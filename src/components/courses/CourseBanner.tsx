import React from 'react';
import { Sparkles, Compass } from 'lucide-react';

interface CourseBannerProps {
  title: string;
  subtitle: string;
  badge?: string;
  imageUrl?: string;
  tagline?: string;
  className?: string;
}

export const CourseBanner: React.FC<CourseBannerProps> = ({
  title,
  subtitle,
  badge = 'UPSC CSE 2027 CURRICULUM',
  imageUrl = 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?auto=format&fit=crop&w=1600&q=80',
  tagline,
  className = '',
}) => {
  return (
    <div
      className={`relative w-full rounded-2xl overflow-hidden border border-[#E8EAF0] shadow-sm select-none ${className}`}
      style={{
        aspectRatio: '16 / 5',
        minHeight: '150px',
        maxHeight: '190px',
      }}
    >
      {/* Background Cover Image with Sophisticated Academic Theme */}
      <img
        src={imageUrl}
        alt={title}
        className="absolute inset-0 w-full h-full object-cover object-center filter brightness-[0.42] contrast-[1.08] transform hover:scale-[1.01] transition-transform duration-700 ease-out"
        loading="lazy"
      />

      {/* Layered Gradient Overlay for Premium Contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-[#0B132B]/95 via-[#0B132B]/80 to-transparent" />
      <div className="absolute inset-0 bg-gradient-to-t from-[#0B132B]/85 via-transparent to-black/25" />

      {/* Subtle Pattern Texture Overlay */}
      <div
        className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 1px 1px, white 1px, transparent 0)',
          backgroundSize: '24px 24px',
        }}
      />

      {/* Content Container */}
      <div className="relative h-full flex flex-col justify-between p-5 sm:p-7 md:p-8 z-10">
        {/* Top Badges */}
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#2563EB]/25 border border-blue-400/30 text-blue-200 text-[11px] font-semibold tracking-wide uppercase">
            <Sparkles className="w-3 h-3 text-blue-300" />
            {badge}
          </span>
          {tagline && (
            <span className="hidden sm:inline-flex items-center gap-1 text-[11px] text-white/70 font-medium border-l border-white/20 pl-2">
              <Compass className="w-3 h-3 text-white/50" />
              {tagline}
            </span>
          )}
        </div>

        {/* Title & Subtitle */}
        <div className="max-w-2xl">
          <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-tight">
            {title}
          </h1>
          <p className="text-xs sm:text-sm text-slate-200/90 mt-1 sm:mt-1.5 font-normal leading-relaxed line-clamp-2">
            {subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
