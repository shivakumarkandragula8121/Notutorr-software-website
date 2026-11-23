import React, { useState } from 'react';
import { X, Sparkles } from 'lucide-react';
import { StickerItem } from '../../../types/journal';
import { stickerLibrary } from '../../../data/journalData';

interface StickerPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectSticker: (sticker: StickerItem) => void;
}

const CATEGORIES = [
  'All',
  'Flowers',
  'Nature',
  'Stars',
  'Hearts',
  'Study',
  'Travel',
  'Washi Tape',
  'Celebrations',
  'Emotions',
];

export const StickerPickerModal: React.FC<StickerPickerModalProps> = ({
  isOpen,
  onClose,
  onSelectSticker,
}) => {
  const [activeCategory, setActiveCategory] = useState('All');

  if (!isOpen) return null;

  const filteredStickers = stickerLibrary.filter(
    (st) => activeCategory === 'All' || st.category === activeCategory
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150"
      role="dialog"
      aria-modal="true"
    >
      <div
        className="w-full max-w-md bg-[#FAF8F5] rounded-3xl shadow-2xl border border-[#EAE5E0] overflow-hidden transform transition-all animate-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE5E0] bg-white">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#80563E]" />
            <h3 className="font-serif text-base font-bold text-[#262321]">Stickers &amp; Tape</h3>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 p-3 overflow-x-auto bg-[#F4EFEA] border-b border-[#EAE5E0] select-none">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-colors cursor-pointer shrink-0 ${
                activeCategory === cat
                  ? 'bg-[#80563E] text-white shadow-2xs'
                  : 'bg-white/80 text-[#89837D] hover:bg-white hover:text-[#262321]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Sticker Grid */}
        <div className="p-6 grid grid-cols-5 gap-3 max-h-72 overflow-y-auto">
          {filteredStickers.map((sticker) => (
            <button
              type="button"
              key={sticker.id}
              onClick={() => {
                onSelectSticker(sticker);
                onClose();
              }}
              className="w-14 h-14 rounded-2xl bg-white border border-[#EAE5E0] hover:border-[#80563E] hover:shadow-md flex flex-col items-center justify-center text-2xl hover:scale-110 transition-all cursor-pointer group"
              title={sticker.name}
            >
              <span>{sticker.emoji}</span>
              <span className="text-[9px] text-[#89837D] group-hover:text-[#80563E] truncate max-w-[48px] mt-0.5">
                {sticker.name}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
