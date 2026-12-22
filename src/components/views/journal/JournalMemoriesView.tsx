import React, { useState } from 'react';
import {
  Camera,
  Plus,
  X,
  MapPin,
  Calendar,
  Sparkles,
  Trash2,
  Maximize2,
} from 'lucide-react';
import { MemoryItem } from '../../../types/journal';
import { formatDateShort } from '../../../utils/journalUtils';

interface JournalMemoriesViewProps {
  memories: MemoryItem[];
  onAddNewMemory: () => void;
  onDeleteMemory: (memoryId: string) => void;
}

export const JournalMemoriesView: React.FC<JournalMemoriesViewProps> = ({
  memories,
  onAddNewMemory,
  onDeleteMemory,
}) => {
  const [activeLightboxMemory, setActiveLightboxMemory] = useState<MemoryItem | null>(null);

  return (
    <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 space-y-6 bg-[#080C13]">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#141B26] p-5 rounded-3xl border border-[#293A52] shadow-2xs">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-[#3294FF] block">
            Visual Life Scrapbook
          </span>
          <h2 className="font-serif text-2xl font-black text-[#F4F7FC] mt-0.5">
            Photo Memories
          </h2>
          <p className="text-xs text-[#A6B1C2] mt-0.5">
            Preserve snapshots of study sessions, mountain treks, family gatherings, and quiet victories.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddNewMemory}
          className="px-4 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-2xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
        >
          <Camera className="w-4 h-4" />
          <span>Capture Memory</span>
        </button>
      </div>

      {/* Gallery Grid */}
      {memories.length === 0 ? (
        <div className="bg-[#141B26] rounded-3xl border border-[#293A52] p-12 text-center">
          <Camera className="w-10 h-10 text-[#778397] mx-auto mb-3 opacity-50" />
          <h3 className="font-serif text-base font-bold text-[#F4F7FC]">No memories captured yet</h3>
          <p className="text-xs text-[#A6B1C2] max-w-sm mx-auto mt-1 mb-4">
            Upload photographs of your journey to build your digital memory album.
          </p>
          <button
            type="button"
            onClick={onAddNewMemory}
            className="px-4 py-2 text-xs font-bold text-white bg-[#1677F8] hover:bg-[#1365D6] rounded-2xl shadow-xs transition-colors inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>+ Add Your First Memory</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {memories.map((mem) => (
            <div
              key={mem.id}
              onClick={() => setActiveLightboxMemory(mem)}
              className="bg-[#141B26] rounded-3xl border border-[#293A52] overflow-hidden shadow-2xs hover:border-[#1677F8] hover:shadow-md transition-all cursor-pointer group flex flex-col justify-between"
            >
              <div className="aspect-square w-full overflow-hidden bg-[#101319] relative">
                <img
                  src={mem.imageUrl}
                  alt={mem.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                {mem.stickers && mem.stickers.length > 0 && (
                  <div className="absolute top-2.5 left-2.5 flex items-center gap-1 bg-[#141B26]/90 backdrop-blur-xs px-2 py-0.5 rounded-full text-xs shadow-2xs border border-[#293A52]">
                    {mem.stickers.map((s, i) => (
                      <span key={i}>{s}</span>
                    ))}
                  </div>
                )}
                <div className="absolute top-2.5 right-2.5 w-7 h-7 rounded-full bg-black/40 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Maximize2 className="w-3.5 h-3.5" />
                </div>
              </div>

              <div className="p-4 space-y-1">
                <div className="flex items-center justify-between text-[10px] text-[#A6B1C2]">
                  <span className="font-semibold text-[#3294FF]">{formatDateShort(mem.date)}</span>
                  {mem.location && (
                    <span className="flex items-center gap-0.5 truncate max-w-[120px]">
                      <MapPin className="w-3 h-3 text-[#3294FF]" />
                      <span className="truncate">{mem.location}</span>
                    </span>
                  )}
                </div>
                <h4 className="font-serif text-xs font-bold text-[#F4F7FC] line-clamp-1 group-hover:text-[#3294FF] transition-colors">
                  {mem.title}
                </h4>
                {mem.caption && (
                  <p className="text-[11px] text-[#A6B1C2] line-clamp-2 leading-relaxed">
                    {mem.caption}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {activeLightboxMemory && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          onClick={() => setActiveLightboxMemory(null)}
        >
          <div
            className="w-full max-w-2xl bg-[#141B26] rounded-3xl overflow-hidden shadow-2xl border border-[#293A52] animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-video w-full bg-black">
              <img
                src={activeLightboxMemory.imageUrl}
                alt={activeLightboxMemory.title}
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                onClick={() => setActiveLightboxMemory(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 text-white flex items-center justify-center hover:bg-black/80 transition-colors"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-3 bg-[#101319]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#3294FF] font-semibold">
                    <span>{formatDateShort(activeLightboxMemory.date)}</span>
                    {activeLightboxMemory.location && (
                      <>
                        <span>•</span>
                        <span className="flex items-center gap-0.5">
                          <MapPin className="w-3 h-3" />
                          <span>{activeLightboxMemory.location}</span>
                        </span>
                      </>
                    )}
                  </div>
                  <h3 className="font-serif text-lg font-bold text-[#F4F7FC] mt-1">
                    {activeLightboxMemory.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onDeleteMemory(activeLightboxMemory.id);
                    setActiveLightboxMemory(null);
                  }}
                  className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-400 hover:bg-rose-500/15 text-xs font-semibold flex items-center gap-1 cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>

              {activeLightboxMemory.caption && (
                <p className="text-xs text-[#A6B1C2] leading-relaxed">
                  {activeLightboxMemory.caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
