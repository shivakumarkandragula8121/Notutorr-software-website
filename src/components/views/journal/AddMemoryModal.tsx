import React, { useState } from 'react';
import { X, Image as ImageIcon, Camera } from 'lucide-react';
import { MemoryItem } from '../../../types/journal';

interface AddMemoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (memoryData: Partial<MemoryItem>) => void;
  defaultDate?: string;
}

const PRESET_PHOTOS = [
  'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1521587760476-6c12a4b040da?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=800&auto=format&fit=crop',
  'https://images.unsplash.com/photo-1499750310107-5fef28a66643?q=80&w=800&auto=format&fit=crop',
];

export const AddMemoryModal: React.FC<AddMemoryModalProps> = ({
  isOpen,
  onClose,
  onSave,
  defaultDate,
}) => {
  const [title, setTitle] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_PHOTOS[0]);
  const [date, setDate] = useState(() => defaultDate || new Date().toISOString().split('T')[0]);
  const [caption, setCaption] = useState('');
  const [location, setLocation] = useState('');
  const [selectedEmoji, setSelectedEmoji] = useState('✨');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Memory title is required.');
      return;
    }
    if (!imageUrl.trim()) {
      setError('Please provide or choose an image.');
      return;
    }

    onSave({
      title: title.trim(),
      imageUrl: imageUrl.trim(),
      date,
      caption: caption.trim() || undefined,
      location: location.trim() || undefined,
      stickers: [selectedEmoji],
    });
    onClose();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImageUrl(reader.result);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg bg-[#FAF8F5] rounded-3xl shadow-2xl border border-[#EAE5E0] overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE5E0] bg-white">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#EDE0D4] text-[#80563E] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#262321]">Capture a Memory</h3>
              <p className="text-[11px] text-[#89837D]">
                Add personal photographs with dates and reflections.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Memory Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError('');
              }}
              placeholder="e.g. Sunset over Western Ghats Trek"
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
              autoFocus
            />
          </div>

          {/* Photo Preview and Selection */}
          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">Photograph</label>
            <div className="w-full h-44 rounded-2xl overflow-hidden border border-[#EAE5E0] bg-slate-100 relative group mb-2 shadow-2xs">
              <img src={imageUrl} alt="Memory Preview" className="w-full h-full object-cover" />
              <label className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center gap-2 text-white text-xs font-bold transition-opacity cursor-pointer">
                <Camera className="w-4 h-4" />
                <span>Upload From Device</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Presets */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              <span className="text-[10px] text-[#89837D] font-medium shrink-0">Preset photos:</span>
              {PRESET_PHOTOS.map((src, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setImageUrl(src)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-transform ${
                    imageUrl === src ? 'border-[#80563E] scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#262321] mb-1.5">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#262321] mb-1.5">
                Location <span className="text-slate-400 font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Coorg, Karnataka"
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">
              Caption / Short Story <span className="text-slate-400 font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What made this moment unforgettable..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#EAE5E0] bg-white text-[#262321] placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#80563E]/20 focus:border-[#80563E]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#262321] mb-1.5">Memory Sticker Tag</label>
            <div className="flex items-center gap-2">
              {['✨', '☕', '🏔️', '🌸', '🏡', '📖', '❤️', '🎉', '🍂'].map((emo) => (
                <button
                  type="button"
                  key={emo}
                  onClick={() => setSelectedEmoji(emo)}
                  className={`w-8 h-8 rounded-xl text-base flex items-center justify-center transition-all cursor-pointer ${
                    selectedEmoji === emo
                      ? 'bg-[#EDE0D4] border-2 border-[#80563E] shadow-2xs scale-110'
                      : 'bg-white border border-[#EAE5E0] hover:bg-slate-50'
                  }`}
                >
                  {emo}
                </button>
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
              Preserve Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
