import React, { useEffect, useRef } from 'react';
import type { AnimationPresetType } from '../../types/celebrations';

interface SeasonalParticleCanvasProps {
  mode: Extract<AnimationPresetType, 'falling_snow' | 'falling_confetti' | 'sparkle'>;
  particleCount?: number;
  speed?: number;
  opacity?: number;
  playing?: boolean;
  colorPalette?: string[];
}

interface Particle {
  x: number;
  y: number;
  radius: number;
  vy: number;
  vx: number;
  alpha: number;
  phase: number;
  rot: number;
  vRot: number;
  color: string;
}

const DEFAULT_CONFETTI_COLORS = ['#F59E0B', '#EC4899', '#38BDF8', '#10B981', '#A855F7', '#F43F5E'];

/**
 * Hardware-friendly canvas overlay rendering falling snow, confetti, or twinkling stars.
 * Automatically pauses when the browser tab is hidden or when prefers-reduced-motion is enabled.
 */
export const SeasonalParticleCanvas: React.FC<SeasonalParticleCanvasProps> = ({
  mode,
  particleCount = 55,
  speed = 1,
  opacity = 0.9,
  playing = true,
  colorPalette,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const palette = colorPalette && colorPalette.length > 0 ? colorPalette : DEFAULT_CONFETTI_COLORS;
    const safeCount = prefersReduced ? Math.min(18, particleCount) : Math.max(8, Math.min(120, particleCount));

    let width = canvas.clientWidth || 960;
    let height = canvas.clientHeight || 300;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 960;
      height = canvas.clientHeight || 300;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const makeParticle = (startRandomY: boolean): Particle => {
      const depth = 0.4 + Math.random() * 0.85;
      return {
        x: Math.random() * width,
        y: startRandomY ? Math.random() * height : -12,
        radius:
          mode === 'falling_snow'
            ? 1.1 + depth * 2.1
            : mode === 'sparkle'
            ? 1.0 + depth * 1.8
            : 3.0 + depth * 2.5,
        vy:
          mode === 'sparkle'
            ? 0.04 * speed
            : (mode === 'falling_snow' ? 0.45 + depth * 0.75 : 0.75 + depth * 1.15) * speed,
        vx: (Math.random() - 0.45) * (mode === 'falling_confetti' ? 0.75 : 0.35) * speed,
        alpha: 0.35 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        rot: Math.random() * Math.PI * 2,
        vRot: (Math.random() - 0.5) * 0.08 * speed,
        color:
          mode === 'falling_snow'
            ? '#FFFFFF'
            : mode === 'sparkle'
            ? '#FEF08A'
            : palette[Math.floor(Math.random() * palette.length)],
      };
    };

    const particles: Particle[] = Array.from({ length: safeCount }, () => makeParticle(true));
    let rafId = 0;
    let lastTs = performance.now();

    const drawFrame = (ts: number) => {
      const dt = Math.min(48, ts - lastTs) / 16.67;
      lastTs = ts;

      ctx.clearRect(0, 0, width, height);

      const activeMotion = playing && !prefersReduced && !document.hidden;

      for (const p of particles) {
        if (activeMotion) {
          p.phase += 0.025 * dt * speed;
          p.y += p.vy * dt;
          p.x += (p.vx + Math.sin(p.phase) * (mode === 'falling_snow' ? 0.28 : 0.5)) * dt;
          p.rot += p.vRot * dt;

          if (mode === 'sparkle') {
            p.alpha = 0.25 + 0.75 * Math.abs(Math.sin(p.phase * 1.3));
          } else if (p.y > height + 14) {
            p.y = -10;
            p.x = Math.random() * width;
          }
          if (p.x > width + 14) p.x = -10;
          if (p.x < -14) p.x = width + 10;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, Math.min(1, p.alpha * opacity));

        if (mode === 'falling_snow') {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = p.color;
          if (p.radius > 2.2) {
            ctx.shadowBlur = 6;
            ctx.shadowColor = 'rgba(224, 242, 254, 0.75)';
          }
          ctx.fill();
        } else if (mode === 'sparkle') {
          ctx.translate(p.x, p.y);
          ctx.fillStyle = p.color;
          ctx.shadowBlur = 8;
          ctx.shadowColor = 'rgba(253, 224, 71, 0.85)';
          const r = p.radius * (0.75 + 0.45 * Math.abs(Math.sin(p.phase)));
          ctx.beginPath();
          ctx.moveTo(0, -r * 1.8);
          ctx.quadraticCurveTo(0, 0, r * 1.8, 0);
          ctx.quadraticCurveTo(0, 0, 0, r * 1.8);
          ctx.quadraticCurveTo(0, 0, -r * 1.8, 0);
          ctx.quadraticCurveTo(0, 0, 0, -r * 1.8);
          ctx.fill();
        } else {
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.radius, -p.radius * 0.55, p.radius * 2, p.radius * 1.1);
        }
        ctx.restore();
      }

      if (activeMotion) {
        rafId = requestAnimationFrame(drawFrame);
      }
    };

    drawFrame(performance.now());
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    ro?.observe(canvas);

    const onVisibility = () => {
      if (!document.hidden && playing && !prefersReduced) {
        cancelAnimationFrame(rafId);
        lastTs = performance.now();
        rafId = requestAnimationFrame(drawFrame);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      cancelAnimationFrame(rafId);
      ro?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [mode, particleCount, speed, opacity, playing, colorPalette]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 w-full h-full"
    />
  );
};
