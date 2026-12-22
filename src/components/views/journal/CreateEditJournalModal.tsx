import React, { useState, useEffect } from 'react';
import { X, BookOpen, Sparkles, Lock, FileText } from 'lucide-react';
import type {
  DigitalJournal,
  JournalPrivacyMode,
  JournalTemplateId,
  JournalThemeId,
} from '../../../types/journal';
import {
  JOURNAL_COVER_PRESETS,
  JOURNAL_ICON_PRESETS,
  JOURNAL_TEMPLATES,
  JOURNAL_THEMES,
} from '../../../services/journalService';

interface CreateEditJournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingJournal?: DigitalJournal | null;
  onSave: (data: {
    name: string;
    description: string;
    icon: string;
    coverImage: string;
    theme: JournalThemeId;
    privacy: JournalPrivacyMode;
    creationMode: 'blank' | 'template';
    templateId?: JournalTemplateId;
  }) => void;
}

export const CreateEditJournalModal: React.FC<CreateEditJournalModalProps> = ({
  isOpen,
  onClose,
  editingJournal,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState('📔');
  const [coverImage, setCoverImage] = useState(JOURNAL_COVER_PRESETS[0]);
  const [theme, setTheme] = useState<JournalThemeId>('warm-ivory');
  const [privacy, setPrivacy] = useState<JournalPrivacyMode>('private');
  const [creationMode, setCreationMode] = useState<'blank' | 'template'>('blank');
  const [templateId, setTemplateId] = useState<JournalTemplateId>('daily-reflection');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingJournal) {
      setName(editingJournal.name);
      setDescription(editingJournal.description || '');
      setIcon(editingJournal.icon || '📔');
      setCoverImage(editingJournal.coverImage || '');
      setTheme(editingJournal.theme || 'warm-ivory');
      setPrivacy(editingJournal.privacy || 'private');
      setCreationMode('blank');
    } else {
      setName('');
      setDescription('');
      setIcon('📔');
      setCoverImage(JOURNAL_COVER_PRESETS[0]);
      setTheme('warm-ivory');
      setPrivacy('private');
      setCreationMode('blank');
      setTemplateId('daily-reflection');
    }
    setError('');
  }, [editingJournal, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Please enter a journal name.');
      return;
    }
    onSave({
      name: name.trim(),
      description: description.trim(),
      icon,
      coverImage,
      theme,
      privacy,
      creationMode,
      templateId: creationMode === 'template' ? templateId : 'blank',
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs overflow-y-auto"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#101319] rounded-3xl border border-[#293A52] shadow-2xl overflow-hidden my-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#172235] border border-[#293A52] flex items-center justify-center text-[#3294FF]">
              <BookOpen className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#F4F7FC]">
                {editingJournal ? 'Customize Journal' : 'Create a New Journal'}
              </h3>
              <p className="text-[11px] text-[#A6B1C2]">
                Personalize your private space with a name, icon, cover, and writing paper theme.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5 max-h-[78vh] overflow-y-auto">
          {error && (
            <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          {/* Creation Mode (only when creating) */}
          {!editingJournal && (
            <div>
              <label className="block text-xs font-bold text-[#F4F7FC] mb-2">
                How would you like to start?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setCreationMode('blank')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    creationMode === 'blank'
                      ? 'border-[#1677F8] bg-[#1677F8]/15'
                      : 'border-[#293A52] bg-[#141B26] hover:bg-[#172235]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F4F7FC]">
                    <FileText className="w-4 h-4 text-[#3294FF]" />
                    <span>Blank Journal</span>
                  </div>
                  <p className="text-[11px] text-[#A6B1C2] mt-1">
                    Start completely fresh with an empty library.
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCreationMode('template')}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    creationMode === 'template'
                      ? 'border-[#1677F8] bg-[#1677F8]/15'
                      : 'border-[#293A52] bg-[#141B26] hover:bg-[#172235]'
                  }`}
                >
                  <div className="flex items-center gap-2 text-xs font-bold text-[#F4F7FC]">
                    <Sparkles className="w-4 h-4 text-[#3294FF]" />
                    <span>Start with Template</span>
                  </div>
                  <p className="text-[11px] text-[#A6B1C2] mt-1">
                    Optional starter folders and first page (fully editable).
                  </p>
                </button>
              </div>

              {creationMode === 'template' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
                  {JOURNAL_TEMPLATES.map((tpl) => (
                    <button
                      type="button"
                      key={tpl.id}
                      onClick={() => {
                        setTemplateId(tpl.id);
                        if (!name.trim()) setName(tpl.name);
                        setIcon(tpl.icon);
                      }}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        templateId === tpl.id
                          ? 'border-[#3294FF] bg-[#172235]'
                          : 'border-[#293A52] bg-[#141B26] hover:bg-[#172235]/70'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-[#F4F7FC]">
                        <span>{tpl.icon}</span>
                        <span>{tpl.name}</span>
                      </div>
                      <p className="text-[10px] text-[#A6B1C2] mt-1 line-clamp-2">{tpl.description}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Name & Description */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
                Journal Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (error) setError('');
                }}
                placeholder="e.g. Quiet Thoughts, Book Highlights, Life Chronicles..."
                className="w-full h-10 px-3.5 rounded-xl border border-[#293A52] bg-[#141B26] text-sm text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
                Description <span className="text-[#778397] font-normal">(Optional)</span>
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is this journal about?"
                className="w-full px-3.5 py-2 rounded-xl border border-[#293A52] bg-[#141B26] text-xs text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:border-[#1677F8]"
              />
            </div>
          </div>

          {/* Choose Icon */}
          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-2">Choose Icon</label>
            <div className="flex flex-wrap gap-1.5">
              {JOURNAL_ICON_PRESETS.map((em) => (
                <button
                  type="button"
                  key={em}
                  onClick={() => setIcon(em)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer border ${
                    icon === em
                      ? 'bg-[#1677F8]/20 border-[#1677F8] scale-105'
                      : 'bg-[#141B26] border-[#293A52] hover:bg-[#172235]'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          {/* Choose Cover */}
          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-2">Choose Cover</label>
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <button
                type="button"
                onClick={() => setCoverImage('')}
                className={`h-14 px-3 rounded-xl border text-[11px] font-semibold shrink-0 cursor-pointer ${
                  coverImage === ''
                    ? 'border-[#1677F8] bg-[#1677F8]/15 text-[#3294FF]'
                    : 'border-[#293A52] bg-[#141B26] text-[#A6B1C2]'
                }`}
              >
                No Cover
              </button>
              {JOURNAL_COVER_PRESETS.map((url, idx) => (
                <button
                  type="button"
                  key={idx}
                  onClick={() => setCoverImage(url)}
                  className={`w-22 h-14 rounded-xl overflow-hidden border-2 shrink-0 cursor-pointer transition-transform ${
                    coverImage === url ? 'border-[#1677F8] scale-105' : 'border-[#293A52] opacity-80 hover:opacity-100'
                  }`}
                >
                  <img src={url} alt={`Cover ${idx + 1}`} className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          {/* Choose Writing Paper Theme */}
          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-2">Writing Surface Theme</label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {JOURNAL_THEMES.map((t) => (
                <button
                  type="button"
                  key={t.id}
                  onClick={() => setTheme(t.id)}
                  className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                    theme === t.id
                      ? 'border-[#1677F8] ring-2 ring-[#1677F8]/30 bg-[#172235]'
                      : 'border-[#293A52] bg-[#141B26] hover:bg-[#172235]/60'
                  }`}
                >
                  <div className={`w-full h-6 rounded-md border mb-1.5 ${t.paperClass} ${t.borderClass}`} />
                  <div className="text-[11px] font-bold text-[#F4F7FC] truncate">{t.name}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Privacy Setting */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#141B26] border border-[#293A52]">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#3294FF]" />
              <div>
                <div className="text-xs font-bold text-[#F4F7FC]">Privacy</div>
                <div className="text-[11px] text-[#A6B1C2]">
                  Private to your authenticated Notutorr account by default.
                </div>
              </div>
            </div>
            <select
              value={privacy}
              onChange={(e) => setPrivacy(e.target.value as JournalPrivacyMode)}
              className="h-8 px-2.5 rounded-lg bg-[#101319] border border-[#293A52] text-xs font-semibold text-[#F4F7FC] focus:outline-hidden cursor-pointer"
            >
              <option value="private">Private (Owner Only)</option>
              <option value="pin-locked">Private + PIN Protected</option>
            </select>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#293A52]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#A6B1C2] hover:bg-[#172235] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] cursor-pointer"
            >
              {editingJournal ? 'Save Changes' : 'Create Journal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
