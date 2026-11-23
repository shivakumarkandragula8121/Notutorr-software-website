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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-sm bg-[#FAF8F5] rounded-3xl shadow-2xl border border-[#EAE5E0] overflow-hidden transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE5E0] bg-white">
          <div className="flex items-center gap-2">
            <FolderPlus className="w-4 h-4 text-[#80563E]" />
            <h3 className="font-serif text-base font-bold text-[#262321]">
              {editingCollection ? 'Edit Collection' : 'New Collection'}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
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
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">Choose Icon</label>
            <div className="flex items-center gap-2 flex-wrap">
              {COMMON_EMOJIS.map((emoji) => (
                <button
                  type="button"
                  key={emoji}
                  onClick={() => setIcon(emoji)}
                  className={`w-9 h-9 rounded-xl text-lg flex items-center justify-center transition-all cursor-pointer ${
                    icon === emoji
                      ? 'bg-[#EDE0D4] border-2 border-[#80563E] shadow-2xs scale-105'
                      : 'bg-white border border-[#EAE5E0] hover:bg-slate-50'
                  }`}
                >
                  {emoji}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">Accent Color</label>
            <div className="flex items-center gap-2">
              {COMMON_COLORS.map((c) => (
                <button
                  type="button"
                  key={c}
                  onClick={() => setColor(c)}
                  className={`w-7 h-7 rounded-full border-2 transition-transform cursor-pointer ${
                    color === c ? 'border-slate-800 scale-110 shadow-xs' : 'border-white'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#EAE5E0]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-[#89837D] hover:bg-slate-200/50 rounded-xl transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 text-xs font-bold text-white bg-[#80563E] hover:bg-[#6e4833] rounded-xl shadow-xs transition-colors cursor-pointer"
            >
              {editingCollection ? 'Save' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
