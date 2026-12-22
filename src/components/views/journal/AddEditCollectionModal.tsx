import React, { useState, useEffect } from 'react';
import { X, FolderPlus } from 'lucide-react';
import { JournalCollection } from '../../../types/journal';

interface AddEditCollectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (collectionData: { name: string; icon: string; color: string }) => void;
  editingCollection?: JournalCollection | null;
}

const COMMON_EMOJIS = ['📚', '🌱', '✈️', '🏡', '⚡', '🎨', '💼', '🧘', '💡', '💖', '🎯', '🌿'];
const COMMON_COLORS = ['#80563E', '#5B8266', '#3E6B89', '#895B72', '#D97736', '#262321', '#4A5568'];

export const AddEditCollectionModal: React.FC<AddEditCollectionModalProps> = ({
  isOpen,
  onClose,
  onSave,
  editingCollection,
}) => {
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('📚');
  const [color, setColor] = useState('#80563E');
  const [error, setError] = useState('');

  useEffect(() => {
    if (editingCollection) {
      setName(editingCollection.name);
      setIcon(editingCollection.icon);
      setColor(editingCollection.color);
    } else {
      setName('');
      setIcon('📚');
      setColor('#80563E');
    }
    setError('');
  }, [editingCollection, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Collection name is required.');
      return;
    }
    onSave({
      name: name.trim(),
      icon,
      color,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm bg-[#101319] rounded-3xl shadow-2xl border border-[#293A52] overflow-hidden transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#3294FF]" />
            <h3 className="font-serif text-base font-bold text-[#F4F7FC]">
              {editingCollection ? 'Edit Collection' : 'New Collection'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-400 bg-rose-500/15 border border-rose-500/30 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
              Collection Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Creative Projects, Gratitude Log"
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Choose Icon</label>
            <div className="flex items-center gap-2 flex-wrap">
              {COMMON_EMOJIS.map((emoji) => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => setIcon(emoji)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                    icon === emoji
                      ? 'bg-[#1677F8]/20 border-2 border-[#1677F8] shadow-2xs scale-105'
                      : 'bg-[#141B26] border border-[#293A52] hover:bg-[#172235]'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Accent Color</label>
            <div className="flex items-center gap-2">
              {COMMON_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                    color === c ? 'border-white scale-110 shadow-xs' : 'border-[#293A52]'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#293A52]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#A6B1C2] hover:bg-[#172235] rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingCollection ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
