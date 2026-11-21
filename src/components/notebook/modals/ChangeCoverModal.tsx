import React, { useRef } from 'react';
import { X, Image as ImageIcon, Upload, Check } from 'lucide-react';

interface ChangeCoverModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCover: string;
  onSelectCover: (coverUrl: string) => void;
}

const PRESET_COVERS = [
  {
    id: 'cover-library',
    name: 'Academic Library & Books',
    url: 'https://images.unsplash.com/photo-1507842229451-7f01be8860f9?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'cover-study-desk',
    name: 'Minimal Study Desk & Notes',
    url: 'https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'cover-constitution',
    name: 'Constitution & Justice',
    url: 'https://images.unsplash.com/photo-1589829545856-d10d557cf95f?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'cover-mountains',
    name: 'Mountain Peak Horizon',
    url: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'cover-architecture',
    name: 'Clean Architectural Geometry',
    url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1600&q=80',
  },
  {
    id: 'cover-minimal-paper',
    name: 'Quiet Reading Atmosphere',
    url: 'https://images.unsplash.com/photo-1497633762265-9d179a990aa6?auto=format&fit=crop&w=1600&q=80',
  },
];

export const ChangeCoverModal: React.FC<ChangeCoverModalProps> = ({
  isOpen,
  onClose,
  currentCover,
  onSelectCover,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleCustomUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          onSelectCover(reader.result);
          onClose();
        }
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-[#E8EDF3] w-full max-w-xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="px-5 py-4 border-b border-[#E8EDF3] flex items-center justify-between bg-[#FAFBFD]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-[#2563EB] flex items-center justify-center">
              <ImageIcon className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-[#172033]">Change Notebook Cover</h3>
              <p className="text-[11px] text-[#64748B]">Select a curated UPSC theme or upload your own banner</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-7 h-7 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-700 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* Preset covers grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {PRESET_COVERS.map((preset) => {
              const isSelected = currentCover === preset.url;
              return (
                <div
                  key={preset.id}
                  onClick={() => {
                    onSelectCover(preset.url);
                    onClose();
                  }}
                  className={`relative aspect-video rounded-xl overflow-hidden border-2 cursor-pointer group transition-all ${
                    isSelected
                      ? 'border-[#2563EB] ring-2 ring-[#2563EB]/30'
                      : 'border-transparent hover:border-[#CBD5E1]'
                  }`}
                >
                  <img
                    src={preset.url}
                    alt={preset.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors" />
                  <span className="absolute bottom-1.5 left-2 right-2 text-[10px] text-white font-medium drop-shadow truncate">
                    {preset.name}
                  </span>
                  {isSelected && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#2563EB] text-white flex items-center justify-center shadow-xs">
                      <Check className="w-3 h-3" />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Upload Custom Banner */}
          <div className="pt-2 border-t border-[#E8EDF3]">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleCustomUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 rounded-xl border border-dashed border-[#E8EDF3] hover:border-[#2563EB] hover:bg-blue-50/40 text-xs font-medium text-[#172033] flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#2563EB]" />
              <span>Upload Custom Banner from Computer</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
