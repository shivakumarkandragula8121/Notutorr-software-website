import React, { useState } from 'react';
import { AUTH_GALAXY_BG, AUTH_GALAXY_BG_PUBLIC } from '../../assets';

const WORKSPACE_STARS = [
  { top: '7%', left: '11%', size: 1.5, delay: '0.2s', duration: '4.1s', twinkle: true },
  { top: '10%', left: '26%', size: 1, delay: '1.1s', duration: '3.6s', twinkle: false },
  { top: '6%', left: '43%', size: 1.5, delay: '2.0s', duration: '4.5s', twinkle: true },
  { top: '14%', left: '58%', size: 1.2, delay: '0.6s', duration: '3.8s', twinkle: false },
  { top: '8%', left: '72%', size: 2, delay: '1.4s', duration: '3.4s', twinkle: true },
  { top: '12%', left: '88%', size: 1.5, delay: '2.4s', duration: '4.2s', twinkle: false },
  { top: '19%', left: '18%', size: 1.2, delay: '0.9s', duration: '3.9s', twinkle: false },
  { top: '22%', left: '66%', size: 1.8, delay: '1.7s', duration: '3.7s', twinkle: true },
  { top: '17%', left: '81%', size: 1.2, delay: '0.4s', duration: '4.3s', twinkle: false },
  { top: '27%', left: '8%', size: 1.5, delay: '2.1s', duration: '4.0s', twinkle: false },
  { top: '31%', left: '92%', size: 1.5, delay: '0.8s', duration: '3.5s', twinkle: true },
  { top: '38%', left: '5%', size: 1.2, delay: '1.5s', duration: '4.4s', twinkle: false },
  { top: '44%', left: '94%', size: 1.4, delay: '2.3s', duration: '3.8s', twinkle: false },
  { top: '58%', left: '7%', size: 1.5, delay: '0.5s', duration: '4.1s', twinkle: false },
  { top: '66%', left: '91%', size: 1.8, delay: '1.9s', duration: '3.6s', twinkle: true },
  { top: '76%', left: '14%', size: 1.2, delay: '1.2s', duration: '4.2s', twinkle: false },
  { top: '82%', left: '84%', size: 1.5, delay: '2.6s', duration: '3.9s', twinkle: false },
  { top: '88%', left: '29%', size: 1.2, delay: '0.7s', duration: '4.5s', twinkle: false },
  { top: '86%', left: '68%', size: 1.2, delay: '1.8s', duration: '4.0s', twinkle: false },
];

/**
 * Ambient dark Milky Way cosmos + delicate celestial wave backdrop shared
 * across all dark-mode workspace modules without affecting foreground cards or text contrast.
 */
export const WorkspaceCosmicBackdrop: React.FC = () => {
  const [galaxySrc, setGalaxySrc] = useState<string>(AUTH_GALAXY_BG);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 z-0 overflow-hidden"
      style={{
        background:
          'linear-gradient(155deg, #060A13 0%, #080E1C 46%, #070B15 100%)',
      }}
    >
      {/* 1. Subtle Milky Way Sky Continuity Layer (cropped upper starband, softly veiled) */}
      <img
        src={galaxySrc}
        onError={() => {
          if (galaxySrc !== AUTH_GALAXY_BG_PUBLIC) {
            setGalaxySrc(AUTH_GALAXY_BG_PUBLIC);
          }
        }}
        alt=""
        className="absolute inset-x-0 top-0 w-full h-[84%] object-cover object-top opacity-[0.21] saturate-110"
        style={{
          maskImage:
            'radial-gradient(ellipse 110% 95% at 58% 22%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 52%, transparent 88%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 110% 95% at 58% 22%, rgba(0,0,0,0.95) 0%, rgba(0,0,0,0.6) 52%, transparent 88%)',
        }}
      />

      {/* 2. Ambient Cosmic Nebula & Milky Way Diagonal Stardust Sweep */}
      <div
        className="absolute inset-0"
        style={{
          background: [
            'radial-gradient(ellipse 58% 48% at 84% 12%, rgba(22, 119, 248, 0.16) 0%, rgba(56, 189, 248, 0.06) 45%, transparent 78%)',
            'linear-gradient(128deg, transparent 18%, rgba(50, 148, 255, 0.07) 44%, rgba(56, 189, 248, 0.05) 56%, transparent 78%)',
            'radial-gradient(ellipse 52% 45% at 14% 88%, rgba(0, 140, 149, 0.11) 0%, rgba(22, 119, 248, 0.05) 48%, transparent 75%)',
          ].join(', '),
        }}
      />

      {/* 3. Subtle Abstract Flowing Wave Ribbons (Dark-Mode Companion to Notutorr Mentor Waves) */}
      <svg
        viewBox="0 0 1440 420"
        preserveAspectRatio="none"
        className="absolute top-0 inset-x-0 w-full h-[44%] opacity-45"
      >
        <defs>
          <linearGradient id="wsCosmicTopWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1677F8" stopOpacity="0.18" />
            <stop offset="50%" stopColor="#38BDF8" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#080C13" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="wsCosmicTopStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38BDF8" stopOpacity="0.04" />
            <stop offset="48%" stopColor="#60A5FA" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <path
          d="M0,0 L1440,0 L1440,120 C1210,35 960,240 620,190 C310,145 170,320 0,275 Z"
          fill="url(#wsCosmicTopWaveA)"
        />
        <path
          d="M0,260 C260,315 510,130 840,185 C1110,230 1280,85 1440,125"
          fill="none"
          stroke="url(#wsCosmicTopStroke)"
          strokeWidth="1.5"
        />
      </svg>

      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-[38%] opacity-45"
      >
        <defs>
          <linearGradient id="wsCosmicBottomWaveA" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#008C95" stopOpacity="0.12" />
            <stop offset="55%" stopColor="#1677F8" stopOpacity="0.14" />
            <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.08" />
          </linearGradient>
          <linearGradient id="wsCosmicBottomStroke" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#2DD4BF" stopOpacity="0.04" />
            <stop offset="55%" stopColor="#38BDF8" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.04" />
          </linearGradient>
        </defs>
        <path
          d="M0,210 C310,115 620,275 960,185 C1180,128 1330,65 1440,95 L1440,360 L0,360 Z"
          fill="url(#wsCosmicBottomWaveA)"
        />
        <path
          d="M0,210 C310,115 620,275 960,185 C1180,128 1330,65 1440,95"
          fill="none"
          stroke="url(#wsCosmicBottomStroke)"
          strokeWidth="1.5"
        />
      </svg>

      {/* 4. Distant Perimeter Starfield & Twinkle Accents */}
      {WORKSPACE_STARS.map((star, idx) => (
        <span
          key={idx}
          className={`absolute rounded-full bg-[#DCEBFF] ${
            star.twinkle ? 'auth-star-twinkle shadow-[0_0_6px_rgba(125,211,252,0.7)]' : 'opacity-35'
          }`}
          style={{
            top: star.top,
            left: star.left,
            width: `${star.size}px`,
            height: `${star.size}px`,
            animationDelay: star.delay,
            animationDuration: star.duration,
          }}
        />
      ))}

      {/* 5. Protective Vignette Keeping Center Typography & Cards Crisp */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 76% 72% at 50% 48%, rgba(8, 12, 19, 0.24) 0%, rgba(6, 10, 18, 0.45) 100%)',
        }}
      />
    </div>
  );
};
