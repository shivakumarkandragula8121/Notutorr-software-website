import React, { useEffect, useState } from 'react';
import {
  NOTUTORR_LOGO,
  NOTUTORR_LOGO_FALLBACK,
  AUTH_GALAXY_BG,
  AUTH_GALAXY_BG_PUBLIC,
} from '../../assets';

const TWINKLE_STARS: Array<{
  top: string;
  left: string;
  size: number;
  delay: string;
  duration: string;
}> = [
  { top: '10%', left: '14%', size: 2, delay: '0.1s', duration: '2.6s' },
  { top: '16%', left: '28%', size: 3, delay: '0.8s', duration: '3.2s' },
  { top: '9%', left: '49%', size: 2, delay: '0.4s', duration: '2.4s' },
  { top: '14%', left: '72%', size: 3, delay: '1.1s', duration: '3.0s' },
  { top: '22%', left: '86%', size: 2, delay: '0.3s', duration: '2.9s' },
  { top: '28%', left: '19%', size: 2, delay: '1.4s', duration: '3.4s' },
  { top: '24%', left: '61%', size: 3, delay: '0.6s', duration: '2.5s' },
  { top: '36%', left: '37%', size: 2, delay: '0.9s', duration: '3.1s' },
  { top: '33%', left: '79%', size: 2, delay: '0.2s', duration: '2.7s' },
  { top: '44%', left: '12%', size: 2, delay: '1.2s', duration: '3.3s' },
  { top: '42%', left: '53%', size: 2, delay: '0.5s', duration: '2.8s' },
  { top: '49%', left: '91%', size: 2, delay: '1.0s', duration: '3.0s' },
];

interface AppLaunchIntroProps {
  onComplete: () => void;
}

/**
 * Full-screen cinematic 2.65s Notutorr opening sequence matching the desktop
 * software launch: galaxy & mountain reveal, twinkling stars, vertical beam,
 * halo, pulse ring, official Notutorr logo, and tagline.
 */
export const AppLaunchIntro: React.FC<AppLaunchIntroProps> = ({ onComplete }) => {
  const [bgSrc, setBgSrc] = useState<string>(AUTH_GALAXY_BG);
  const [stage, setStage] = useState<'playing' | 'fading'>('playing');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const img = new Image();
    img.onerror = () => setBgSrc(AUTH_GALAXY_BG_PUBLIC);
    img.src = AUTH_GALAXY_BG;

    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      onComplete();
      return;
    }

    const fadeTimer = window.setTimeout(() => setStage('fading'), 2150);
    const doneTimer = window.setTimeout(() => onComplete(), 2650);
    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#050C1C] flex flex-col items-center justify-center px-6 text-center select-none overflow-hidden transition-opacity duration-500 ease-out ${
        stage === 'fading' ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Full-Screen Galaxy & Mountain Landscape Background */}
      <div
        aria-hidden="true"
        className="auth-galaxy-intro fixed inset-0 w-screen h-screen pointer-events-none"
        style={{
          backgroundImage: `url("${bgSrc}")`,
          backgroundSize: 'cover',
          backgroundPosition: 'center center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      {/* Deep Navy Readability Gradient */}
      <div
        aria-hidden="true"
        className="fixed inset-0 w-screen h-screen pointer-events-none bg-gradient-to-b from-[#040B1A]/45 via-[#071226]/38 to-[#040B1A]/62"
      />

      {/* Gentle Upper-Sky Twinkling Stars */}
      <div aria-hidden="true" className="fixed inset-0 w-screen h-screen pointer-events-none overflow-hidden">
        {TWINKLE_STARS.map((star, idx) => (
          <span
            key={idx}
            className="auth-star-twinkle absolute rounded-full bg-[#DCEBFF] shadow-[0_0_8px_rgba(147,197,253,0.9)]"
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
      </div>

      {/* Centered Beam + Halo + Pulse + Official Notutorr Logo */}
      <div className="relative z-10 flex items-center justify-center w-52 h-52 sm:w-60 sm:h-60">
        {/* Vertical Blue-White Beam Behind Logo */}
        <div
          className="auth-beam-rise absolute -top-24 bottom-2 w-24 sm:w-28 rounded-full blur-2xl pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(191,219,254,0.02) 0%, rgba(125,211,252,0.52) 48%, rgba(37,99,235,0.28) 82%, rgba(5,12,28,0) 100%)',
          }}
        />
        {/* Illuminated Halo */}
        <div
          className="auth-beam-rise absolute w-40 h-40 sm:w-44 sm:h-44 rounded-full blur-xl pointer-events-none"
          style={{
            background:
              'radial-gradient(circle, rgba(224,242,254,0.5) 0%, rgba(56,189,248,0.26) 45%, rgba(22,119,248,0) 75%)',
          }}
        />
        {/* Outward Expanding Light Pulse */}
        <div className="auth-pulse-ring absolute w-28 h-28 sm:w-32 sm:h-32 rounded-full border border-[#7DD3FC]/65 shadow-[0_0_28px_rgba(56,189,248,0.55)] pointer-events-none" />

        {/* Official Notutorr Logo */}
        <div className="auth-logo-emerge relative w-24 h-24 sm:w-28 sm:h-28 rounded-3xl bg-[#071329]/75 border border-[#7DD3FC]/45 shadow-[0_0_40px_rgba(22,119,248,0.5)] backdrop-blur-md p-2.5 flex items-center justify-center">
          <img
            src={NOTUTORR_LOGO}
            onError={(e) => {
              (e.currentTarget as HTMLImageElement).src = NOTUTORR_LOGO_FALLBACK;
            }}
            alt="NOTUTORR"
            className="w-full h-full object-contain rounded-2xl"
          />
        </div>
      </div>

      {/* Tagline */}
      <p className="auth-tagline-reveal relative z-10 mt-4 text-sm sm:text-base md:text-lg font-medium tracking-wide text-[#F4F8FF] drop-shadow-[0_2px_14px_rgba(8,24,56,0.9)]">
        Built by Aspirants Built for Aspirants.
      </p>
    </div>
  );
};
