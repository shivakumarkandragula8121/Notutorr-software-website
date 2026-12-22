import React from 'react';
import {
  Award,
  BookMarked,
  BookOpen,
  Download,
  FileCheck2,
  FileSpreadsheet,
  FolderOpen,
  Globe,
  History,
  Landmark,
  Library,
  Lock,
  Map,
  Newspaper,
  Scale,
  ScrollText,
  Trees,
  TrendingUp,
} from 'lucide-react';

export function getLibraryIcon(name: string, className = 'w-5 h-5') {
  switch (name) {
    case 'Download':
      return <Download className={className} />;
    case 'FileCheck2':
      return <FileCheck2 className={className} />;
    case 'Newspaper':
      return <Newspaper className={className} />;
    case 'BookMarked':
      return <BookMarked className={className} />;
    case 'Trees':
      return <Trees className={className} />;
    case 'Globe':
      return <Globe className={className} />;
    case 'Landmark':
      return <Landmark className={className} />;
    case 'ScrollText':
      return <ScrollText className={className} />;
    case 'FileSpreadsheet':
      return <FileSpreadsheet className={className} />;
    case 'TrendingUp':
      return <TrendingUp className={className} />;
    case 'History':
      return <History className={className} />;
    case 'Library':
      return <Library className={className} />;
    case 'Map':
      return <Map className={className} />;
    case 'Scale':
      return <Scale className={className} />;
    case 'Award':
      return <Award className={className} />;
    case 'FolderOpen':
      return <FolderOpen className={className} />;
    case 'BookOpen':
    default:
      return <BookOpen className={className} />;
  }
}

const HARDCOVER_PALETTES = [
  'from-[#7F1D1D] to-[#450A0A] border-[#B91C1C]/50',
  'from-[#1E3A8A] to-[#0F172A] border-[#3B82F6]/45',
  'from-[#065F46] to-[#022C22] border-[#10B981]/45',
  'from-[#78350F] to-[#451A03] border-[#F59E0B]/45',
  'from-[#581C87] to-[#2E1065] border-[#A855F7]/45',
  'from-[#115E59] to-[#042F2E] border-[#14B8A6]/45',
];

export const ShelfBooksCluster: React.FC<{
  seedIndex: number;
  titles?: string[];
  accentColor?: string;
}> = ({ seedIndex, titles = [], accentColor = '#D4A853' }) => {
  const spineHeights = ['h-14', 'h-16', 'h-12', 'h-[62px]', 'h-14'];
  return (
    <div className="relative flex items-end justify-center gap-1.5 px-3 pt-4 pb-1 min-h-[76px]">
      {/* Warm overhead golden shelf spotlight */}
      <div
        className="pointer-events-none absolute inset-x-4 top-0 h-12 rounded-full blur-xl opacity-25"
        style={{ background: accentColor }}
      />
      {spineHeights.map((hCls, idx) => {
        const pal = HARDCOVER_PALETTES[(seedIndex + idx) % HARDCOVER_PALETTES.length];
        const spineTitle = titles[idx];
        return (
          <div
            key={idx}
            title={spineTitle || undefined}
            className={`relative w-5 sm:w-6 ${hCls} rounded-t-[3px] bg-gradient-to-b ${pal} border shadow-[2px_4px_10px_rgba(0,0,0,0.65)] transition-transform duration-200 group-hover:-translate-y-1 flex flex-col items-center justify-between py-1.5 px-0.5`}
          >
            {/* Gold foil bands on hardcover spine */}
            <div className="w-full h-[2px] bg-[#E5C170]/70 rounded-full" />
            <div className="w-[2px] flex-1 my-1 bg-white/15 rounded-full" />
            <div className="w-full h-[2px] bg-[#E5C170]/70 rounded-full" />
          </div>
        );
      })}
    </div>
  );
};

export const WoodenPlankLedge: React.FC = () => (
  <div className="relative w-full">
    <div className="h-3 w-full rounded-sm bg-gradient-to-b from-[#6B3F23] via-[#4E2C17] to-[#2C170B] border-t border-[#9B6642]/55 shadow-[0_6px_16px_rgba(0,0,0,0.75)]" />
  </div>
);

export const LuxuryBookCoverThumb: React.FC<{
  title: string;
  subtitle?: string;
  coverImage?: string;
  accentSeed?: number;
  badgeText?: string;
  locked?: boolean;
}> = ({ title, subtitle, coverImage, accentSeed = 0, badgeText, locked }) => {
  const pal = HARDCOVER_PALETTES[accentSeed % HARDCOVER_PALETTES.length];

  if (coverImage) {
    return (
      <div className="relative w-full aspect-[3/4] rounded-xl overflow-hidden border border-[#2C3E5B] bg-[#0B1220] shadow-lg">
        <img
          src={coverImage}
          alt={title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
        {badgeText && (
          <span className="absolute top-2 left-2 px-2 py-0.5 rounded-md bg-black/75 backdrop-blur-sm border border-[#D4A853]/50 text-[#F6D37A] text-[10px] font-bold">
            {badgeText}
          </span>
        )}
        {locked && (
          <span className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/80 border border-amber-500/40 text-amber-300">
            <Lock className="w-3 h-3" />
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full aspect-[3/4] rounded-xl overflow-hidden bg-gradient-to-br ${pal} border p-3.5 flex flex-col justify-between shadow-[0_10px_24px_rgba(0,0,0,0.55)]`}
    >
      {/* Hardcover spine crease highlight */}
      <div className="pointer-events-none absolute inset-y-0 left-0 w-2.5 bg-gradient-to-r from-black/45 via-white/15 to-transparent" />
      <div className="flex items-start justify-between gap-1 pl-2">
        <span className="text-[9px] font-black uppercase tracking-widest text-[#E5C170]/90">
          {badgeText || 'NOTUTORR'}
        </span>
        {locked && <Lock className="w-3.5 h-3.5 text-amber-300 shrink-0" />}
      </div>
      <div className="pl-2 my-auto">
        <div className="w-8 h-[1.5px] bg-[#E5C170]/60 mb-2" />
        <div className="font-playfair text-xs sm:text-sm font-black text-[#F8FAFC] leading-snug line-clamp-4">
          {title}
        </div>
        {subtitle && (
          <div className="text-[10px] text-[#E2E8F0]/75 mt-1 line-clamp-2">{subtitle}</div>
        )}
      </div>
      <div className="pl-2 flex items-center justify-between text-[9px] text-[#E5C170]/75 font-bold uppercase tracking-wider border-t border-white/10 pt-1.5">
        <span>Digital Library</span>
        <span>PDF</span>
      </div>
    </div>
  );
};
