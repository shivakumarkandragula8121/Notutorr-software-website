import React, { useEffect, useRef, useState } from 'react';
import type { DoodleAnimationState, DoodleEvent } from '../../types/doodleEvents';
import { NotutorrMascotsStage } from './NotutorrMascotsStage';
import { RiveDoodleCanvas } from './RiveDoodleCanvas';

export interface NewYearDoodleProps {
  event: DoodleEvent;
  /** Optional override for Admin Live Preview testing */
  forcedState?: DoodleAnimationState | null;
  /** When true, renders inline inside an admin preview container instead of absolute overlay */
  previewMode?: boolean;
  className?: string;
}

function getIstDateKey(): string {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

/**
 * Reusable Notutorr Google Doodle Component (`NewYearDoodle`).
 * - Renders permanent 3D cartoon student mascots (or Rive / transparent WebM / static fallback)
 * - Plays complete Greeting + animated Typography on first dashboard visit per IST day
 * - Transitions smoothly into continuous Idle breathing/blinking
 * - Periodically triggers short Celebrations every 2–3 minutes (configurable)
 * - Interactive click/tap triggers an instant special celebration burst
 * - Pauses automatically on tab hide / off-screen and respects `prefers-reduced-motion`
 */
export const NewYearDoodle: React.FC<NewYearDoodleProps> = ({
  event,
  forcedState = null,
  previewMode = false,
  className = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [animState, setAnimState] = useState<DoodleAnimationState>('idle');
  const [showGreetingBanner, setShowGreetingBanner] = useState(true);
  const [riveFailed, setRiveFailed] = useState(false);
  const [webmFailed, setWebmFailed] = useState(false);
  const [clickCount, setClickCount] = useState(0);
  const burstTimeoutRef = useRef<number | null>(null);

  // Detect prefers-reduced-motion accessibility preference
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  // Pause animations when tab is hidden or element is off-screen
  useEffect(() => {
    const onVisChange = () => setIsVisible(document.visibilityState === 'visible');
    document.addEventListener('visibilitychange', onVisChange);
    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      observer = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (entry) setIsVisible(entry.isIntersecting && document.visibilityState === 'visible');
        },
        { threshold: 0.05 }
      );
      observer.observe(containerRef.current);
    }
    return () => {
      document.removeEventListener('visibilitychange', onVisChange);
      observer?.disconnect();
    };
  }, []);

  // Reset asset error states when event changes
  useEffect(() => {
    setRiveFailed(false);
    setWebmFailed(false);
  }, [event.id, event.assetMode, event.riveAssetUrl, event.webmAssetUrl]);

  // First-visit greeting sequence + periodic 2–3 min celebrations
  useEffect(() => {
    if (forcedState) {
      setAnimState(forcedState);
      setShowGreetingBanner(true);
      return;
    }
    if (reducedMotion) {
      setAnimState('static');
      setShowGreetingBanner(true);
      return;
    }

    const storageKey = `notutorr_doodle_seen_${event.id}_${getIstDateKey()}`;
    let alreadyWelcomedToday = false;
    try {
      alreadyWelcomedToday = !previewMode && localStorage.getItem(storageKey) === '1';
    } catch {}

    if (!alreadyWelcomedToday) {
      setAnimState('greeting');
      setShowGreetingBanner(true);
      try {
        if (!previewMode) localStorage.setItem(storageKey, '1');
      } catch {}
      burstTimeoutRef.current = window.setTimeout(() => {
        setAnimState('idle');
      }, 6500);
    } else {
      setAnimState('idle');
      setShowGreetingBanner(true);
    }

    const intervalMs = Math.max(20, event.celebrationIntervalSeconds || 150) * 1000;
    const periodic = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setAnimState('celebration');
      if (burstTimeoutRef.current) window.clearTimeout(burstTimeoutRef.current);
      burstTimeoutRef.current = window.setTimeout(() => {
        setAnimState('idle');
      }, 4800);
    }, intervalMs);

    return () => {
      window.clearInterval(periodic);
      if (burstTimeoutRef.current) window.clearTimeout(burstTimeoutRef.current);
    };
  }, [event.id, event.celebrationIntervalSeconds, forcedState, reducedMotion, previewMode]);

  const effectiveState: DoodleAnimationState = reducedMotion ? 'static' : forcedState || animState;
  const isPaused = !isVisible || effectiveState === 'static';

  const handleInteractiveClick = () => {
    if (reducedMotion) return;
    setClickCount((c) => c + 1);
    setAnimState('interactive');
    setShowGreetingBanner(true);
    if (burstTimeoutRef.current) window.clearTimeout(burstTimeoutRef.current);
    burstTimeoutRef.current = window.setTimeout(() => {
      setAnimState(forcedState || 'idle');
    }, 4200);
  };

  const renderVisualAsset = () => {
    if (event.assetMode === 'rive' && event.riveAssetUrl && !riveFailed && !reducedMotion) {
      return (
        <RiveDoodleCanvas
          src={event.riveAssetUrl}
          stateMachine={event.riveStateMachine}
          paused={isPaused}
          triggerCount={clickCount}
          onErrorFallback={() => setRiveFailed(true)}
        />
      );
    }

    if (event.assetMode === 'webm' && event.webmAssetUrl && !webmFailed && !reducedMotion) {
      return (
        <video
          src={event.webmAssetUrl}
          autoPlay={!isPaused}
          loop
          muted
          playsInline
          onError={() => setWebmFailed(true)}
          className="w-full h-full object-contain bg-transparent pointer-events-none"
        />
      );
    }

    if (event.assetMode === 'static' && event.staticFallbackUrl) {
      return (
        <img
          src={event.staticFallbackUrl}
          alt={event.greetingText || event.eventName}
          className="w-full h-full object-contain bg-transparent pointer-events-none"
          loading="lazy"
        />
      );
    }

    return (
      <NotutorrMascotsStage
        state={effectiveState}
        effects={event.effects}
        accentPrimary={event.accentPrimary}
        accentSecondary={event.accentSecondary}
        glowColor={event.glowColor}
        paused={isPaused}
        burstNonce={clickCount}
      />
    );
  };

  return (
    <div
      ref={containerRef}
      onClick={handleInteractiveClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleInteractiveClick();
        }
      }}
      title={`${event.greetingText} — Click the Notutorr mascots to celebrate!`}
      aria-label={`${event.greetingText}. Click to trigger celebration animation.`}
      className={`group cursor-pointer select-none flex flex-col items-center ${
        previewMode
          ? 'relative w-[220px] sm:w-[270px]'
          : 'absolute bottom-full right-1 sm:right-3 lg:right-5 z-20 mb-[-6px] w-[150px] sm:w-[168px] md:w-[172px] lg:w-[235px] xl:w-[276px]'
      } ${className}`}
    >
      {/* Animated Special Greeting Typography (e.g. HAPPY NEW YEAR 2027) */}
      {showGreetingBanner && event.greetingText && (
        <div
          className={`relative overflow-hidden mb-[-2px] px-3 py-0.5 rounded-full border backdrop-blur-md transition-all duration-300 z-30 ${
            effectiveState === 'greeting' || effectiveState === 'celebration' || effectiveState === 'interactive'
              ? 'scale-105 shadow-[0_0_24px_rgba(56,189,248,0.55)]'
              : 'opacity-95 group-hover:scale-105 shadow-[0_4px_14px_rgba(2,8,23,0.45)]'
          }`}
          style={{
            background: 'linear-gradient(90deg, rgba(12,20,40,0.92), rgba(23,37,84,0.92))',
            borderColor: `${event.accentPrimary}77`,
          }}
        >
          <span
            className="relative z-10 text-[9px] sm:text-[11px] font-black tracking-[0.13em] uppercase bg-clip-text text-transparent whitespace-nowrap"
            style={{
              backgroundImage: `linear-gradient(90deg, #FFFFFF 0%, ${event.accentPrimary} 42%, ${event.accentSecondary} 78%, #FFFFFF 100%)`,
              backgroundSize: '200% 100%',
              animation: isPaused ? 'none' : 'ntGreetingShimmer 3.2s linear infinite',
            }}
          >
            {event.greetingText}
          </span>
          <style>{`
            @keyframes ntGreetingShimmer {
              0% { background-position: 0% 50%; }
              100% { background-position: 200% 50%; }
            }
          `}</style>
        </div>
      )}

      {/* 3D Motion-Graphics Mascot Stage Container */}
      <div className="w-full aspect-[320/146] relative transition-transform duration-200 group-hover:scale-[1.03] active:scale-[0.98]">
        {renderVisualAsset()}
      </div>
    </div>
  );
};

export default NewYearDoodle;
