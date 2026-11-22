import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ModuleHeaderBannerProps {
  title: string;
  badgeText: string;
  badgeIcon?: LucideIcon;
  badgeBgColor?: string;
  badgeTextColor?: string;
  subtitle: string;
  bannerImage: string;
  fallbackImage?: string;
  imageAlt?: string;
}

export const ModuleHeaderBanner: React.FC<ModuleHeaderBannerProps> = ({
  title,
  badgeText,
  badgeIcon: BadgeIcon,
  badgeBgColor = 'bg-white/90',
  badgeTextColor = 'text-slate-800',
  subtitle,
  bannerImage,
  fallbackImage,
  imageAlt = 'Page Header Banner',
}) => {
  return (
    <section
      aria-label={`${title} Header Banner`}
      className="w-full shrink-0 relative h-[140px] sm:h-[160px] lg:h-[175px] overflow-hidden border-b-2 border-white shadow-[0_8px_20px_-6px_rgba(100,116,139,0.1)] bg-[#F8FAFC]"
    >
      <img
        src={bannerImage}
        onError={(e) => {
          if (fallbackImage) {
            (e.currentTarget as HTMLImageElement).src = fallbackImage;
          }
        }}
        alt={imageAlt}
        className="w-full h-full object-cover object-center"
        width={1920}
        height={800}
        loading="eager"
      />

      {/* Soft Ambient Scrim & Integrated Playfair Heading */}
      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-black/20 flex flex-col items-center justify-center text-center p-4 sm:p-6 select-none">
        <div
          className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full ${badgeBgColor} backdrop-blur-md shadow-2xs ${badgeTextColor} text-[11px] font-bold mb-2 border border-white/80`}
        >
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          {BadgeIcon && <BadgeIcon className="w-3 h-3" />}
          <span>{badgeText}</span>
        </div>

        <h1 className="font-playfair text-2xl sm:text-3xl lg:text-4xl font-black text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.65)] tracking-tight">
          {title}
        </h1>

        <p className="text-[11px] sm:text-xs text-white/90 font-medium max-w-md mt-1 drop-shadow-xs leading-normal">
          {subtitle}
        </p>
      </div>
    </section>
  );
};
