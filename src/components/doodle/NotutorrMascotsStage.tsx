import React, { useEffect, useRef } from 'react';
import type { DoodleAnimationState, DoodleEffectsConfig } from '../../types/doodleEvents';
import mascotLeftImg from '../../assets/doodle/mascot_left.webp';
import mascotCenterImg from '../../assets/doodle/mascot_center.webp';
import mascotRightImg from '../../assets/doodle/mascot_right.webp';

interface NotutorrMascotsStageProps {
  state: DoodleAnimationState;
  effects: DoodleEffectsConfig;
  accentPrimary?: string;
  accentSecondary?: string;
  glowColor?: string;
  paused?: boolean;
  /** Incremented on every user click/tap to fire an instant fireworks + confetti salvo */
  burstNonce?: number;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  drag: number;
  trail: Array<{ x: number; y: number }>;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  w: number;
  h: number;
  rot: number;
  vRot: number;
  tilt: number;
  vTilt: number;
  color: string;
  life: number;
  maxLife: number;
}

interface AmbientStar {
  x: number;
  y: number;
  r: number;
  phase: number;
  speed: number;
  color: string;
}

/**
 * Permanent Notutorr 3D Pixar-Style Google Doodle Motion-Graphics Stage:
 *  - Left:   Male student wearing royal blue hoodie ('N' crest), waving
 *  - Center: Female student wearing cream sweater, glasses & pink scarf, cheering
 *  - Right:  Male student wearing dark navy hoodie with gold-blue party popper
 *
 * Combines high-resolution transparent 3D character renders with:
 *  - 60fps HTML5 Canvas multi-stage fireworks, 3D tumbling foil confetti, & glowing bokeh stars
 *  - Independent CSS 3D perspective squash-and-stretch choreography (idle, greeting, celebration, interactive)
 *  - Kinetic glowing pedestal arc with synced per-mascot ground shadows
 *  - Automatic pause on tab hide / off-screen and static fallback for prefers-reduced-motion
 */
export const NotutorrMascotsStage: React.FC<NotutorrMascotsStageProps> = ({
  state,
  effects,
  accentPrimary = '#38BDF8',
  accentSecondary = '#F59E0B',
  glowColor = '#60A5FA',
  paused = false,
  burstNonce = 0,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef<DoodleAnimationState>(state);
  const effectsRef = useRef<DoodleEffectsConfig>(effects);
  const pausedRef = useRef<boolean>(paused);
  const triggerSalvoRef = useRef<((intensity?: number) => void) | null>(null);

  stateRef.current = state;
  effectsRef.current = effects;
  pausedRef.current = paused;

  const isStatic = state === 'static';
  const isGreeting = state === 'greeting';
  const isCelebrating = state === 'celebration' || state === 'interactive';
  const isExcited = isGreeting || isCelebrating;
  const playState = paused || isStatic ? 'paused' : 'running';

  // Trigger extra fireworks + confetti cannon burst whenever user clicks or enters excited state
  useEffect(() => {
    if (paused || isStatic) return;
    if (burstNonce > 0) {
      triggerSalvoRef.current?.(1.35);
    }
  }, [burstNonce, paused, isStatic]);

  useEffect(() => {
    if (paused || isStatic) return;
    if (state === 'greeting' || state === 'celebration' || state === 'interactive') {
      triggerSalvoRef.current?.(1.15);
    }
  }, [state, paused, isStatic]);

  // 60fps Canvas Motion-Graphics Particle Engine (Fireworks + 3D Confetti + Bokeh Stardust)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 380;
    const H = 180;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const palette = [
      accentPrimary,
      accentSecondary,
      '#FDE047',
      '#F472B6',
      '#A78BFA',
      '#34D399',
      '#FFFFFF',
    ];

    const sparks: SparkParticle[] = [];
    const confetti: ConfettiPiece[] = [];
    const stars: AmbientStar[] = Array.from({ length: 16 }, (_, i) => ({
      x: 18 + ((i * 73) % (W - 36)),
      y: 12 + ((i * 41) % (H - 58)),
      r: 1.1 + (i % 3) * 0.75,
      phase: i * 0.9,
      speed: 1.6 + (i % 4) * 0.45,
      color: palette[i % palette.length],
    }));

    const spawnFirework = (cx: number, cy: number, count = 20, scale = 1) => {
      if (!effectsRef.current.fireworks && !effectsRef.current.sparkles) return;
      const baseColor = palette[Math.floor(Math.random() * (palette.length - 1))];
      const secondaryColor = palette[Math.floor(Math.random() * palette.length)];
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.2;
        const speed = (1.1 + Math.random() * 2.1) * scale;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 34 + Math.random() * 22,
          size: 1.4 + Math.random() * 1.4,
          color: i % 3 === 0 ? '#FFFFFF' : i % 2 === 0 ? baseColor : secondaryColor,
          gravity: 0.035,
          drag: 0.96,
          trail: [],
        });
      }
    };

    const spawnConfettiCannon = (count = 22, originX = 286, originY = 92) => {
      if (!effectsRef.current.confetti && !effectsRef.current.partyPopper) return;
      for (let i = 0; i < count; i++) {
        const spread = -Math.PI * 0.85 + Math.random() * Math.PI * 0.7;
        const speed = 1.9 + Math.random() * 3.1;
        confetti.push({
          x: originX + (Math.random() - 0.5) * 20,
          y: originY + (Math.random() - 0.5) * 14,
          vx: Math.cos(spread) * speed,
          vy: Math.sin(spread) * speed - 0.9,
          w: 4.5 + Math.random() * 3.5,
          h: 2.6 + Math.random() * 2.2,
          rot: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 0.25,
          tilt: Math.random() * Math.PI * 2,
          vTilt: 0.12 + Math.random() * 0.16,
          color: palette[Math.floor(Math.random() * (palette.length - 1))],
          life: 0,
          maxLife: 58 + Math.random() * 36,
        });
      }
    };

    const triggerSalvo = (intensity = 1) => {
      spawnFirework(52 + Math.random() * 26, 36 + Math.random() * 24, Math.round(20 * intensity), intensity);
      spawnFirework(310 + Math.random() * 34, 28 + Math.random() * 26, Math.round(22 * intensity), intensity);
      window.setTimeout(() => {
        if (!pausedRef.current && stateRef.current !== 'static') {
          spawnFirework(185 + (Math.random() - 0.5) * 44, 22 + Math.random() * 18, Math.round(18 * intensity), 0.95 * intensity);
        }
      }, 240);
      spawnConfettiCannon(Math.round(24 * intensity), 278, 92);
      spawnConfettiCannon(Math.round(12 * intensity), 115, 96);
    };
    triggerSalvoRef.current = triggerSalvo;

    // Static fallback frame when reduced-motion is enabled
    const drawStaticFrame = () => {
      ctx.clearRect(0, 0, W, H);
      for (const s of stars) {
        ctx.save();
        ctx.globalAlpha = 0.65;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    };

    if (paused || state === 'static') {
      drawStaticFrame();
      return () => {
        triggerSalvoRef.current = null;
      };
    }

    // Initial welcoming burst
    spawnFirework(62, 42, 16, 0.9);
    spawnFirework(324, 34, 18, 0.95);
    if (state !== 'idle') {
      spawnConfettiCannon(18, 282, 92);
    }

    let rafId = 0;
    let frame = 0;

    const tick = () => {
      frame += 1;
      ctx.clearRect(0, 0, W, H);

      const curState = stateRef.current;
      const excited = curState === 'greeting' || curState === 'celebration' || curState === 'interactive';

      // Periodic autonomous fireworks (Google Doodle live feel)
      const fwInterval = excited ? 42 : 115;
      if (frame % fwInterval === 0) {
        const spots = [
          [52, 40],
          [326, 34],
          [124, 26],
          [268, 28],
        ];
        const [sx, sy] = spots[Math.floor(Math.random() * spots.length)];
        spawnFirework(
          sx + (Math.random() - 0.5) * 26,
          sy + (Math.random() - 0.5) * 14,
          excited ? 20 : 14,
          excited ? 1.05 : 0.8
        );
      }

      if (excited && frame % 58 === 0) {
        spawnConfettiCannon(14, 280, 92);
      }

      // 1. Twinkling motion-graphics stars
      if (effectsRef.current.sparkles) {
        for (const s of stars) {
          const alpha = 0.25 + 0.7 * (0.5 + 0.5 * Math.sin(frame * 0.045 * s.speed + s.phase));
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = s.color;
          ctx.translate(s.x, s.y);
          // 4-point sparkle diamond
          const r = s.r * (0.85 + 0.35 * alpha);
          ctx.beginPath();
          ctx.moveTo(0, -r * 2.1);
          ctx.quadraticCurveTo(0, 0, r * 2.1, 0);
          ctx.quadraticCurveTo(0, 0, 0, r * 2.1);
          ctx.quadraticCurveTo(0, 0, -r * 2.1, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r * 2.1);
          ctx.fill();
          ctx.restore();
        }
      }

      // 2. Fireworks sparks with luminous trails
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.life += 1;
        if (p.life >= p.maxLife) {
          sparks.splice(i, 1);
          continue;
        }
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 5) p.trail.shift();

        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;

        const progress = p.life / p.maxLife;
        const alpha = Math.max(0, 1 - progress * progress);

        if (p.trail.length > 1) {
          ctx.beginPath();
          ctx.moveTo(p.trail[0].x, p.trail[0].y);
          for (let t = 1; t < p.trail.length; t++) {
            ctx.lineTo(p.trail[t].x, p.trail[t].y);
          }
          ctx.lineTo(p.x, p.y);
          ctx.strokeStyle = p.color;
          ctx.globalAlpha = alpha * 0.55;
          ctx.lineWidth = p.size * 0.85;
          ctx.lineCap = 'round';
          ctx.stroke();
        }

        ctx.globalAlpha = alpha;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * (1 - progress * 0.35), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 3. 3D tumbling foil confetti ribbons
      for (let i = confetti.length - 1; i >= 0; i--) {
        const c = confetti[i];
        c.life += 1;
        if (c.life >= c.maxLife || c.y > H + 12) {
          confetti.splice(i, 1);
          continue;
        }
        c.vx *= 0.985;
        c.vy += 0.055;
        c.x += c.vx + Math.sin(c.tilt) * 0.35;
        c.y += c.vy;
        c.rot += c.vRot;
        c.tilt += c.vTilt;

        const alpha = Math.max(0, 1 - Math.pow(c.life / c.maxLife, 2));
        const flipScale = Math.cos(c.tilt);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(c.x, c.y);
        ctx.rotate(c.rot);
        ctx.scale(1, Math.max(0.18, Math.abs(flipScale)));
        ctx.fillStyle = c.color;
        ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
        // Specular foil glint
        if (Math.abs(flipScale) > 0.72) {
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fillRect(-c.w / 2, -c.h / 2, c.w * 0.45, c.h);
        }
        ctx.restore();
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      triggerSalvoRef.current = null;
    };
  }, [paused, state === 'static', accentPrimary, accentSecondary]);

  const leftAnim = isStatic
    ? 'none'
    : isCelebrating
      ? 'nt3dJumpCheer 0.92s cubic-bezier(0.34,1.56,0.64,1) infinite'
      : isGreeting
        ? 'nt3dWaveBounce 1.1s cubic-bezier(0.34,1.56,0.64,1) infinite'
        : 'nt3dIdleLeft 3.4s ease-in-out infinite';

  const centerAnim = isStatic
    ? 'none'
    : isCelebrating
      ? 'nt3dDanceCenter 0.88s cubic-bezier(0.34,1.56,0.64,1) 0.14s infinite'
      : isGreeting
        ? 'nt3dJumpCheer 1.05s cubic-bezier(0.34,1.56,0.64,1) 0.15s infinite'
        : 'nt3dIdleCenter 3.1s ease-in-out 0.4s infinite';

  const rightAnim = isStatic
    ? 'none'
    : isCelebrating
      ? 'nt3dPopperDance 0.94s cubic-bezier(0.34,1.56,0.64,1) 0.26s infinite'
      : isGreeting
        ? 'nt3dPopperFire 1.15s cubic-bezier(0.34,1.56,0.64,1) 0.25s infinite'
        : 'nt3dIdleRight 3.6s ease-in-out 0.8s infinite';

  return (
    <div
      className="relative w-full h-full select-none pointer-events-none overflow-visible"
      style={{
        ['--doodle-play' as any]: playState,
        perspective: '800px',
      }}
    >
      <style>{`
        @keyframes nt3dIdleLeft {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(-1.5deg) rotateY(4deg) scale(1, 1); }
          50% { transform: translate3d(0, -4.5px, 6px) rotateZ(2.5deg) rotateY(-4deg) scale(0.985, 1.025); }
        }
        @keyframes nt3dIdleCenter {
          0%, 100% { transform: translate3d(0, 0px, 8px) rotateZ(0deg) rotateY(0deg) scale(1, 1); }
          45% { transform: translate3d(0, -5px, 14px) rotateZ(-2deg) rotateY(6deg) scale(0.985, 1.028); }
          75% { transform: translate3d(0, -2.5px, 10px) rotateZ(2deg) rotateY(-6deg) scale(1.01, 0.99); }
        }
        @keyframes nt3dIdleRight {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(1.5deg) rotateY(-5deg) scale(1, 1); }
          50% { transform: translate3d(0, -4px, 6px) rotateZ(-2.8deg) rotateY(5deg) scale(0.99, 1.02); }
        }
        @keyframes nt3dWaveBounce {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(0deg) scale(1.04, 0.95); }
          28% { transform: translate3d(0, -13px, 14px) rotateZ(-6deg) rotateY(10deg) scale(0.95, 1.07); }
          55% { transform: translate3d(0, -10px, 12px) rotateZ(5deg) rotateY(-6deg) scale(0.98, 1.04); }
          82% { transform: translate3d(0, 1px, 0) rotateZ(-1deg) scale(1.06, 0.94); }
        }
        @keyframes nt3dJumpCheer {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(0deg) scale(1.05, 0.94); }
          32% { transform: translate3d(0, -16px, 18px) rotateZ(-5deg) rotateY(12deg) scale(0.94, 1.08); }
          58% { transform: translate3d(0, -12px, 16px) rotateZ(5deg) rotateY(-10deg) scale(0.97, 1.05); }
          84% { transform: translate3d(0, 1.5px, 0) rotateZ(0deg) scale(1.07, 0.93); }
        }
        @keyframes nt3dDanceCenter {
          0%, 100% { transform: translate3d(0, 0px, 10px) rotateZ(0deg) scale(1.05, 0.94); }
          25% { transform: translate3d(-2px, -15px, 20px) rotateZ(-6deg) rotateY(14deg) scale(0.95, 1.07); }
          50% { transform: translate3d(0, -1px, 12px) rotateZ(0deg) scale(1.05, 0.95); }
          75% { transform: translate3d(2px, -15px, 20px) rotateZ(6deg) rotateY(-14deg) scale(0.95, 1.07); }
        }
        @keyframes nt3dPopperFire {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(0deg) scale(1.03, 0.96); }
          24% { transform: translate3d(2px, -4px, 6px) rotateZ(7deg) scale(1.04, 0.96); }
          48% { transform: translate3d(-2px, -14px, 16px) rotateZ(-7deg) rotateY(-12deg) scale(0.95, 1.08); }
          80% { transform: translate3d(0, 1px, 0) rotateZ(1deg) scale(1.05, 0.95); }
        }
        @keyframes nt3dPopperDance {
          0%, 100% { transform: translate3d(0, 0px, 0) rotateZ(1deg) scale(1.05, 0.94); }
          30% { transform: translate3d(-2px, -15px, 18px) rotateZ(-8deg) rotateY(-14deg) scale(0.94, 1.08); }
          60% { transform: translate3d(2px, -9px, 12px) rotateZ(6deg) rotateY(10deg) scale(0.98, 1.04); }
          85% { transform: translate3d(0, 1.5px, 0) rotateZ(0deg) scale(1.06, 0.94); }
        }
        @keyframes ntArcPulse {
          0%, 100% { opacity: 0.78; transform: scaleX(0.97); }
          50% { opacity: 1; transform: scaleX(1.03); }
        }
        @keyframes ntShadowSync {
          0%, 100% { transform: scale(1); opacity: 0.55; }
          40% { transform: scale(0.72); opacity: 0.25; }
        }
        .nt-doodle-anim {
          animation-play-state: var(--doodle-play, running) !important;
          transform-origin: 50% 92%;
          will-change: transform;
        }
      `}</style>

      {/* 60fps Live Motion-Graphics Canvas: Fireworks, 3D Foil Confetti & Shimmering Stars */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="absolute -inset-x-[10%] -top-[28%] bottom-[-6%] w-[120%] h-[134%] pointer-events-none z-20"
      />

      {/* Ambient Volumetric Halo Behind the 3D Trio */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[8%] bottom-[4%] h-[62%] rounded-full blur-2xl pointer-events-none z-0 transition-opacity duration-500"
        style={{
          background: `radial-gradient(ellipse at 50% 75%, ${glowColor}55 0%, ${accentSecondary}24 48%, transparent 78%)`,
          opacity: isExcited ? 0.95 : 0.65,
        }}
      />

      {/* Luminous Kinetic Energy Arc Pedestal */}
      <svg
        viewBox="0 0 320 40"
        aria-hidden="true"
        className="absolute inset-x-0 bottom-[-2px] w-full h-[26%] overflow-visible pointer-events-none z-10 nt-doodle-anim"
        style={{ animation: isStatic ? 'none' : 'ntArcPulse 2.8s ease-in-out infinite' }}
      >
        <defs>
          <linearGradient id="ntLiveArcGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentPrimary} stopOpacity="0" />
            <stop offset="22%" stopColor={accentPrimary} stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="78%" stopColor={accentSecondary} stopOpacity="0.95" />
            <stop offset="100%" stopColor={accentSecondary} stopOpacity="0" />
          </linearGradient>
          <filter id="ntLiveArcGlow" x="-20%" y="-80%" width="140%" height="260%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <path
          d="M 16 20 Q 160 36 304 20"
          fill="none"
          stroke="url(#ntLiveArcGrad)"
          strokeWidth="3.2"
          strokeLinecap="round"
          filter="url(#ntLiveArcGlow)"
        />
        <path
          d="M 46 25 Q 160 37 274 25"
          fill="none"
          stroke="#FFFFFF"
          strokeOpacity="0.45"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>

      {/* 3D Pixar-Style Permanent Notutorr Student Mascot Trio */}
      <div
        className="relative z-10 w-full h-full flex items-end justify-center pb-[5px] px-[4%]"
        role="img"
        aria-label="Three 3D Notutorr student mascots celebrating"
      >
        {/* MASCOT 1 (LEFT): Royal Blue 'N' Hoodie Student */}
        <div
          className="relative w-[35%] h-[88%] flex items-end justify-center -mr-[5%] z-10 nt-doodle-anim"
          style={{ animation: leftAnim }}
        >
          <span
            aria-hidden="true"
            className="absolute bottom-[1px] w-[62%] h-[6px] rounded-full bg-slate-950/70 blur-[3px] nt-doodle-anim"
            style={{ animation: isExcited && !isStatic ? 'ntShadowSync 0.92s ease-in-out infinite' : 'none' }}
          />
          <img
            src={mascotLeftImg}
            alt="Notutorr male student mascot in royal blue N hoodie"
            draggable={false}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_6px_14px_rgba(3,10,28,0.65)]"
          />
        </div>

        {/* MASCOT 2 (CENTER): Cream Sweater, Glasses & Pink Scarf Student */}
        <div
          className="relative w-[33%] h-[94%] flex items-end justify-center z-20 nt-doodle-anim"
          style={{ animation: centerAnim }}
        >
          <span
            aria-hidden="true"
            className="absolute bottom-[1px] w-[64%] h-[6px] rounded-full bg-slate-950/75 blur-[3px] nt-doodle-anim"
            style={{ animation: isExcited && !isStatic ? 'ntShadowSync 0.88s ease-in-out 0.14s infinite' : 'none' }}
          />
          <img
            src={mascotCenterImg}
            alt="Notutorr female student mascot in cream sweater and pink scarf"
            draggable={false}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_8px_16px_rgba(3,10,28,0.72)]"
          />
        </div>

        {/* MASCOT 3 (RIGHT): Dark Navy Hoodie Student with Party Popper */}
        <div
          className="relative w-[37%] h-[88%] flex items-end justify-center -ml-[5%] z-10 nt-doodle-anim"
          style={{ animation: rightAnim }}
        >
          <span
            aria-hidden="true"
            className="absolute bottom-[1px] w-[62%] h-[6px] rounded-full bg-slate-950/70 blur-[3px] nt-doodle-anim"
            style={{ animation: isExcited && !isStatic ? 'ntShadowSync 0.94s ease-in-out 0.26s infinite' : 'none' }}
          />
          <img
            src={mascotRightImg}
            alt="Notutorr male student mascot in dark blue hoodie with party popper"
            draggable={false}
            className="w-full h-full object-contain object-bottom drop-shadow-[0_6px_14px_rgba(3,10,28,0.65)]"
          />
        </div>
      </div>
    </div>
  );
};

export default NotutorrMascotsStage;
