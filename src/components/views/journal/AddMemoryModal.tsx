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
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150 overflow-y-auto"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-lg bg-[#101319] rounded-3xl shadow-2xl border border-[#293A52] overflow-hidden my-8 transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#293A52] bg-[#141B26]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#172235] text-[#3294FF] border border-[#293A52] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-serif text-base font-bold text-[#F4F7FC]">Capture a Memory</h3>
              <p className="text-[11px] text-[#A6B1C2]">
                Add personal photographs with dates and reflections.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-[#A6B1C2] hover:text-[#F4F7FC] hover:bg-[#172235] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 text-xs font-semibold text-rose-400 bg-rose-500/15 border border-rose-500/30 rounded-xl">
              {error}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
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
              className="w-full h-10 px-3 text-sm rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
              autoFocus
            />
          </div>

          {/* Photo Preview and Selection */}
          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Photograph</label>
            <div className="w-full h-44 rounded-2xl overflow-hidden border border-[#293A52] bg-[#141B26] relative group mb-2 shadow-2xs">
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
              <span className="text-[10px] text-[#A6B1C2] font-medium shrink-0">Preset photos:</span>
              {PRESET_PHOTOS.map((src, i) => (
                <button
                  type="button"
                  key={i}
                  onClick={() => setImageUrl(src)}
                  className={`w-10 h-10 rounded-lg overflow-hidden border-2 shrink-0 transition-transform ${
                    imageUrl === src ? 'border-[#1677F8] scale-105' : 'border-transparent opacity-70 hover:opacity-100'
                  }`}
                >
                  <img src={src} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8] cursor-pointer"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
                Location <span className="text-[#778397] font-normal">(Optional)</span>
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="e.g. Coorg, Karnataka"
                className="w-full h-9 px-3 text-xs rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">
              Caption / Short Story <span className="text-[#778397] font-normal">(Optional)</span>
            </label>
            <textarea
              rows={2}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="What made this moment unforgettable..."
              className="w-full px-3 py-2 text-xs rounded-xl border border-[#293A52] bg-[#141B26] text-[#F4F7FC] placeholder-[#778397] focus:outline-hidden focus:ring-2 focus:ring-[#1677F8]/30 focus:border-[#1677F8]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F4F7FC] mb-1.5">Memory Sticker Tag</label>
            <div className="flex items-center gap-2">
              {['✨', '☕', '🏔️', '🌸', '🏡', '📖', '❤️', '🎉', '🍂'].map((emo) => (
                <button
                  type="button"
                  key={emo}
                  onClick={() => setSelectedEmoji(emo)}
                  className={`w-8 h-8 rounded-xl text-base flex items-center justify-center transition-all cursor-pointer ${
                    selectedEmoji === emo
                      ? 'bg-[#1677F8]/20 border-2 border-[#1677F8] shadow-2xs scale-110'
                      : 'bg-[#141B26] border border-[#293A52] hover:bg-[#172235]'
                  }`}
                >
                  {emo}
                </button>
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
              Preserve Memory
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
