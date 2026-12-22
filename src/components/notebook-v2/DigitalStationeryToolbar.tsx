import React, { useState } from 'react';
import {
  Highlighter,
  Pen,
  StickyNote,
  Pencil,
  Eraser,
  Minus,
  ArrowUpRight,
  Circle,
  Square,
  Stamp,
  Bookmark,
  Flag,
  Settings2,
} from 'lucide-react';

export interface StationeryState {
  activeTool:
    | 'cursor'
    | 'highlight'
    | 'pen'
    | 'pencil'
    | 'eraser'
    | 'line'
    | 'arrow'
    | 'circle'
    | 'rectangle';
  highlightColor: string;
  penColor: string;
  strokeWidth: number;
  penOpacity: number;
}

export const HIGHLIGHTER_COLORS = [
  { name: 'Yellow', hex: '#FEF08A' },
  { name: 'Pink', hex: '#FBCFE8' },
  { name: 'Green', hex: '#BBF7D0' },
  { name: 'Blue', hex: '#BFDBFE' },
  { name: 'Orange', hex: '#FED7AA' },
  { name: 'Purple', hex: '#E9D5FF' },
];

export const STICKY_COLORS = [
  { id: 'yellow', hex: '#FEF08A', label: 'Yellow' },
  { id: 'pink', hex: '#FBCFE8', label: 'Pink' },
  { id: 'blue', hex: '#BFDBFE', label: 'Blue' },
  { id: 'green', hex: '#BBF7D0', label: 'Green' },
  { id: 'orange', hex: '#FED7AA', label: 'Orange' },
];

export const STUDY_STAMPS = [
  { id: 'important', label: 'IMPORTANT', color: '#EF4444' },
  { id: 'revise', label: 'REVISE', color: '#F59E0B' },
  { id: 'difficult', label: 'DIFFICULT', color: '#8B5CF6' },
  { id: 'completed', label: 'COMPLETED', color: '#10B981' },
  { id: 'doubt', label: 'DOUBT', color: '#EC4899' },
  { id: 'prelims', label: 'PRELIMS', color: '#258FD0' },
  { id: 'mains', label: 'MAINS', color: '#0EA5E9' },
];

interface DigitalStationeryToolbarProps {
  state: StationeryState;
  onChange: (next: StationeryState) => void;
  onApplyHighlight?: (color: string) => void;
  onInsertSticky?: (color: string) => void;
  onInsertStamp?: (stamp: { id: string; label: string; color: string }) => void;
  onAddMarker?: (markerType: 'bookmark' | 'tab' | 'flag', color: string) => void;
  compact?: boolean;
}

export const DigitalStationeryToolbar: React.FC<DigitalStationeryToolbarProps> = ({
  state,
  onChange,
  onApplyHighlight,
  onInsertSticky,
  onInsertStamp,
  onAddMarker,
}) => {
  const [openMenu, setOpenMenu] = useState<'stamps' | 'stickies' | 'markers' | 'config' | null>(null);
  const [customMeanings, setCustomMeanings] = useState<Record<string, string>>({
    '#FEF08A': 'Core Concept',
    '#FBCFE8': 'Important Date / Fact',
    '#BBF7D0': 'Prelims High-Yield',
    '#BFDBFE': 'Mains Example',
  });

  const setTool = (activeTool: StationeryState['activeTool']) => {
    onChange({ ...state, activeTool });
  };

  return (
    <div className="relative bg-[#11253A] border border-[#29425B] rounded-2xl px-3 py-2 flex flex-wrap items-center gap-2 text-xs shadow-lg">
      {/* A. Highlighters */}
      <div className="flex items-center gap-1 pr-2 border-r border-[#29425B]">
        <Highlighter className="w-3.5 h-3.5 text-[#55B9F0] mr-1" />
        {HIGHLIGHTER_COLORS.map((c) => (
          <button
            key={c.hex}
            type="button"
            title={`${c.name} Highlighter (${customMeanings[c.hex] || 'Highlight'})`}
            onClick={() => {
              onChange({ ...state, activeTool: 'highlight', highlightColor: c.hex });
              onApplyHighlight?.(c.hex);
            }}
            className={`w-5 h-5 rounded-full border transition-transform cursor-pointer hover:scale-110 ${
              state.activeTool === 'highlight' && state.highlightColor === c.hex
                ? 'ring-2 ring-white scale-110'
                : 'border-white/30'
            }`}
            style={{ backgroundColor: c.hex }}
          />
        ))}
      </div>

      {/* B. Colour Pens */}
      <div className="flex items-center gap-1.5 pr-2 border-r border-[#29425B]">
        <button
          type="button"
          onClick={() => setTool('pen')}
          title="Colour Pen"
          className={`p-1.5 rounded-lg border cursor-pointer ${
            state.activeTool === 'pen'
              ? 'bg-[#258FD0] text-white border-[#55B9F0]'
              : 'bg-[#17314A] text-[#AFC2D4] border-[#29425B]'
          }`}
        >
          <Pen className="w-3.5 h-3.5" />
        </button>
        <input
          type="color"
          value={state.penColor}
          onChange={(e) => onChange({ ...state, penColor: e.target.value, activeTool: 'pen' })}
          title="Pen Colour"
          className="w-5 h-5 rounded border-0 bg-transparent cursor-pointer"
        />
        <select
          value={state.strokeWidth}
          onChange={(e) => onChange({ ...state, strokeWidth: Number(e.target.value) })}
          title="Stroke Width"
          className="bg-[#17314A] border border-[#29425B] text-white rounded px-1.5 py-0.5 text-[11px]"
        >
          <option value={2}>2px</option>
          <option value={4}>4px</option>
          <option value={6}>6px</option>
          <option value={10}>10px</option>
        </select>
        <select
          value={state.penOpacity}
          onChange={(e) => onChange({ ...state, penOpacity: Number(e.target.value) })}
          title="Pen Opacity"
          className="bg-[#17314A] border border-[#29425B] text-white rounded px-1.5 py-0.5 text-[11px]"
        >
          <option value={1}>100%</option>
          <option value={0.7}>70%</option>
          <option value={0.4}>40%</option>
        </select>
      </div>

      {/* D. Drawing Tools */}
      <div className="flex items-center gap-1 pr-2 border-r border-[#29425B]">
        {[
          { id: 'pencil' as const, icon: Pencil, label: 'Pencil' },
          { id: 'eraser' as const, icon: Eraser, label: 'Eraser' },
          { id: 'line' as const, icon: Minus, label: 'Line' },
          { id: 'arrow' as const, icon: ArrowUpRight, label: 'Arrow' },
          { id: 'circle' as const, icon: Circle, label: 'Circle' },
          { id: 'rectangle' as const, icon: Square, label: 'Rectangle' },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              title={t.label}
              onClick={() => setTool(t.id)}
              className={`p-1.5 rounded-lg border cursor-pointer ${
                state.activeTool === t.id
                  ? 'bg-[#258FD0] text-white border-[#55B9F0]'
                  : 'bg-[#17314A] text-[#AFC2D4] border-[#29425B] hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
            </button>
          );
        })}
      </div>

      {/* C. Sticky Notes, E. Study Stamps, F. Page Markers */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'stickies' ? null : 'stickies')}
          className="px-2.5 py-1.5 rounded-lg bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <StickyNote className="w-3.5 h-3.5 text-yellow-300" />
          <span>Sticky</span>
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'stamps' ? null : 'stamps')}
          className="px-2.5 py-1.5 rounded-lg bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <Stamp className="w-3.5 h-3.5 text-rose-400" />
          <span>Stamps</span>
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'markers' ? null : 'markers')}
          className="px-2.5 py-1.5 rounded-lg bg-[#17314A] hover:bg-[#1E3D5C] border border-[#29425B] text-[#AFC2D4] hover:text-white flex items-center gap-1 cursor-pointer"
        >
          <Bookmark className="w-3.5 h-3.5 text-[#55B9F0]" />
          <span>Markers</span>
        </button>

        <button
          type="button"
          onClick={() => setOpenMenu(openMenu === 'config' ? null : 'config')}
          title="Customise Stationery Meanings"
          className="p-1.5 rounded-lg bg-[#17314A] border border-[#29425B] text-[#AFC2D4] hover:text-white cursor-pointer"
        >
          <Settings2 className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Popover Menus */}
      {openMenu === 'stickies' && (
        <div className="absolute top-full left-4 mt-2 z-40 bg-[#11253A] border border-[#29425B] rounded-xl p-3 shadow-2xl flex items-center gap-2">
          <span className="text-[11px] font-bold text-[#AFC2D4]">Insert Sticky:</span>
          {STICKY_COLORS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => {
                onInsertSticky?.(sc.id);
                setOpenMenu(null);
              }}
              className="w-6 h-6 rounded-lg border border-black/20 cursor-pointer hover:scale-110 transition-transform"
              style={{ backgroundColor: sc.hex }}
              title={sc.label}
            />
          ))}
        </div>
      )}

      {openMenu === 'stamps' && (
        <div className="absolute top-full left-24 mt-2 z-40 bg-[#11253A] border border-[#29425B] rounded-xl p-3 shadow-2xl flex flex-wrap gap-1.5 max-w-xs">
          {STUDY_STAMPS.map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => {
                onInsertStamp?.(st);
                setOpenMenu(null);
              }}
              className="px-2.5 py-1 rounded-lg text-[10px] font-black text-white border border-white/20 cursor-pointer hover:opacity-90"
              style={{ backgroundColor: st.color }}
            >
              {st.label}
            </button>
          ))}
        </div>
      )}

      {openMenu === 'markers' && (
        <div className="absolute top-full right-10 mt-2 z-40 bg-[#11253A] border border-[#29425B] rounded-xl p-3 shadow-2xl flex items-center gap-2">
          <button
            type="button"
            onClick={() => { onAddMarker?.('bookmark', '#258FD0'); setOpenMenu(null); }}
            className="px-2.5 py-1 rounded-lg bg-[#17314A] text-white flex items-center gap-1 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5 text-[#55B9F0]" /> Bookmark
          </button>
          <button
            type="button"
            onClick={() => { onAddMarker?.('flag', '#EF4444'); setOpenMenu(null); }}
            className="px-2.5 py-1 rounded-lg bg-[#17314A] text-white flex items-center gap-1 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 text-rose-400" /> Red Flag
          </button>
          <button
            type="button"
            onClick={() => { onAddMarker?.('tab', '#10B981'); setOpenMenu(null); }}
            className="px-2.5 py-1 rounded-lg bg-[#17314A] text-white flex items-center gap-1 cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5 text-emerald-400" /> Green Tab
          </button>
        </div>
      )}

      {openMenu === 'config' && (
        <div className="absolute top-full right-0 mt-2 z-40 bg-[#11253A] border border-[#29425B] rounded-xl p-3 shadow-2xl w-72 space-y-2">
          <div className="text-[11px] font-bold text-[#55B9F0]">Customise Highlighter Meanings</div>
          {HIGHLIGHTER_COLORS.slice(0, 4).map((c) => (
            <div key={c.hex} className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full shrink-0" style={{ backgroundColor: c.hex }} />
              <input
                type="text"
                value={customMeanings[c.hex] || ''}
                onChange={(e) => setCustomMeanings({ ...customMeanings, [c.hex]: e.target.value })}
                className="flex-1 px-2 py-1 rounded bg-[#0B1728] border border-[#29425B] text-white text-[11px]"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
