import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import type {
  AnimationPresetType,
  CelebrationAsset,
  CelebrationEvent,
} from '../../types/celebrations';
import { SeasonalParticleCanvas } from './SeasonalParticleCanvas';
import { DEFAULT_LAYER_ANIMATION_CONFIG } from './animationPresets';

export interface SeasonalCelebrationEngineProps {
  event: CelebrationEvent;
  /** Render mode: live homepage hero or interactive admin preview/editor */
  mode?: 'live' | 'preview' | 'editor';
  /** Force viewport profile during Admin responsive preview */
  viewport?: 'desktop' | 'tablet' | 'mobile';
  /** Play/pause state (used by Admin Timeline Preview) */
  playing?: boolean;
  /** Explicit scrubber position in seconds when paused or scrubbing */
  scrubSeconds?: number | null;
  /** Selected layer ID highlight inside Scene Editor */
  selectedLayerId?: string | null;
  /** Callback when a layer is clicked in Scene Editor */
  onSelectLayer?: (layerId: string) => void;
  /** Drag-to-reposition callback in Scene Editor (returns new X% and Y%) */
  onDragLayer?: (layerId: string, posX: number, posY: number) => void;
  /** Optional class override on outer container */
  className?: string;
}

function resolveAnimationStyle(
  preset: AnimationPresetType,
  cfg: CelebrationAsset['animationConfig'],
  asset: CelebrationAsset,
  speedMultiplier: number,
  playing: boolean,
  scrubSeconds: number | null | undefined,
  isHovered: boolean,
  scaleAdjust = 1
): React.CSSProperties {
  const merged = { ...DEFAULT_LAYER_ANIMATION_CONFIG, ...(cfg || {}) };
  const effectiveSpeed = Math.max(0.2, (merged.speed || 1) * (speedMultiplier || 1));
  const durationSec = Math.max(0.4, (merged.duration || 10) / effectiveSpeed);
  const delaySec = merged.delay || 0;
  const loopVal = merged.loopCount === 'infinite' || !merged.loopCount ? 'infinite' : String(merged.loopCount);

  const isHoverOnly = merged.trigger === 'on_hover';
  const effectivePlaying = isHoverOnly ? playing && isHovered : playing;

  const isScrubbing = scrubSeconds !== null && scrubSeconds !== undefined;
  const effectiveDelay = isScrubbing
    ? `${-((Math.max(0, scrubSeconds - delaySec)) % durationSec)}s`
    : `${delaySec}s`;

  const startX = merged.direction === 'rtl' && merged.startX < 50 ? 130 : merged.startX;
  const endX = merged.direction === 'rtl' && merged.endX > 50 ? -35 : merged.endX;

  let animName = 'celebStaticLayer';
  let timing = 'ease-in-out';

  switch (preset) {
    case 'fly_across':
    case 'loop':
      animName = 'celebFlyAcross';
      timing = 'linear';
      break;
    case 'enter_left':
    case 'enter_right':
      animName = 'celebEnterSlide';
      timing = 'cubic-bezier(0.22, 1, 0.36, 1)';
      break;
    case 'float':
    case 'hover':
      animName = 'celebFloat';
      timing = 'ease-in-out';
      break;
    case 'bounce':
      animName = 'celebBounce';
      timing = 'cubic-bezier(0.45, 0.05, 0.55, 0.95)';
      break;
    case 'rotate':
      animName = 'celebRotateSlow';
      timing = 'linear';
      break;
    case 'parallax':
      animName = 'celebParallaxDrift';
      timing = 'ease-in-out';
      break;
    case 'fade_in_out':
      animName = 'celebFadeBreath';
      timing = 'ease-in-out';
      break;
    case 'pulse':
      animName = 'celebPulseSoft';
      timing = 'ease-in-out';
      break;
    default:
      animName = 'celebStaticLayer';
      timing = 'linear';
      break;
  }

  const baseVars: Record<string, string | number> = {
    '--celeb-pos-x': asset.positionX,
    '--celeb-pos-y': asset.positionY,
    '--celeb-start-x': startX ?? -40,
    '--celeb-end-x': endX ?? 135,
    '--celeb-start-y': merged.startY ?? asset.positionY,
    '--celeb-end-y': merged.endY ?? asset.positionY,
    '--celeb-amp': `${merged.amplitude ?? 8}px`,
    '--celeb-rot': asset.rotation ?? 0,
    '--celeb-scale': (asset.scale ?? 1) * scaleAdjust,
  };

  const usesKeyframes = preset !== 'none' && preset !== 'falling_snow' && preset !== 'falling_confetti' && preset !== 'sparkle';

  return {
    ...(baseVars as React.CSSProperties),
    position: 'absolute',
    left: 0,
    top: 0,
    width: `${asset.width}%`,
    height: `${asset.height}%`,
    opacity: asset.opacity ?? 1,
    zIndex: Math.max(2, asset.layerOrder || 2),
    mixBlendMode: asset.blendMode && asset.blendMode !== 'normal' ? asset.blendMode : undefined,
    transform: usesKeyframes
      ? undefined
      : `translate(-50%, -50%) translate3d(${asset.positionX}cqw, ${asset.positionY}cqh, 0) rotate(${asset.rotation || 0}deg) scale(${(asset.scale || 1) * scaleAdjust})`,
    animationName: usesKeyframes ? animName : undefined,
    animationDuration: usesKeyframes ? `${durationSec}s` : undefined,
    animationDelay: usesKeyframes ? effectiveDelay : undefined,
    animationTimingFunction: usesKeyframes ? timing : undefined,
    animationIterationCount: usesKeyframes
      ? preset === 'enter_left' || preset === 'enter_right'
        ? loopVal === 'infinite'
          ? '1'
          : loopVal
        : loopVal
      : undefined,
    animationFillMode: usesKeyframes ? 'both' : undefined,
    animationPlayState: usesKeyframes
      ? effectivePlaying && !isScrubbing
        ? 'running'
        : 'paused'
      : undefined,
    willChange: usesKeyframes ? 'transform, opacity' : undefined,
  };
}

/**
 * Reusable layered seasonal & Google Doodle-style animation stage.
 * Can operate live inside HomeDashboard or interactively inside Admin Scene Editor & Live Preview.
 */
export const SeasonalCelebrationEngine: React.FC<SeasonalCelebrationEngineProps> = ({
  event,
  mode = 'live',
  viewport,
  playing = true,
  scrubSeconds = null,
  selectedLayerId = null,
  onSelectLayer,
  onDragLayer,
  className = '',
}) => {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [stageHovered, setStageHovered] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [tabVisible, setTabVisible] = useState(() =>
    typeof document !== 'undefined' ? !document.hidden : true
  );
  const [detectedViewport, setDetectedViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');

  // Track responsive viewport if not forced by Admin Preview
  useEffect(() => {
    if (viewport) return;
    const syncVp = () => {
      const w = window.innerWidth;
      if (w < 640) setDetectedViewport('mobile');
      else if (w < 1024) setDetectedViewport('tablet');
      else setDetectedViewport('desktop');
    };
    syncVp();
    window.addEventListener('resize', syncVp);
    return () => window.removeEventListener('resize', syncVp);
  }, [viewport]);

  // Auto-pause motion loops when background tab is inactive
  useEffect(() => {
    const onVis = () => setTabVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, []);

  // Preload all visual artwork assets cleanly
  useEffect(() => {
    for (const a of event.assets || []) {
      if (a.storageUrl && !['mp4', 'webm', 'audio'].includes(a.assetFormat)) {
        const img = new Image();
        img.src = a.storageUrl;
      }
    }
  }, [event.assets]);

  // Optional audio playback controller (strictly opt-in click)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (soundEnabled && playing && tabVisible) {
      audio.volume = 0.25;
      audio.play().catch(() => setSoundEnabled(false));
    } else {
      audio.pause();
    }
  }, [soundEnabled, playing, tabVisible]);

  const activeViewport = viewport || detectedViewport;
  const speedMult = event.sceneConfig?.backgroundConfig?.animationSpeed ?? 1;
  const effectivePlaying = playing && tabVisible;

  const sortedAssets = useMemo(() => {
    const list = Array.isArray(event.assets) ? [...event.assets] : [];
    return list
      .filter((a) => {
        if (activeViewport === 'mobile' && a.visibleOnMobile === false) return false;
        if (activeViewport === 'desktop' && a.visibleOnDesktop === false) return false;
        return true;
      })
      .sort((a, b) => (a.layerOrder || 0) - (b.layerOrder || 0));
  }, [event.assets, activeViewport]);

  const baseBackgroundLayers = sortedAssets.filter(
    (a) => a.assetType === 'background' || a.assetType === 'main_scene'
  );
  const particleLayers = sortedAssets.filter(
    (a) =>
      a.assetType === 'particles' ||
      a.animationPreset === 'falling_snow' ||
      a.animationPreset === 'falling_confetti' ||
      a.animationPreset === 'sparkle'
  );
  const motionObjectLayers = sortedAssets.filter(
    (a) =>
      a.assetType !== 'background' &&
      a.assetType !== 'main_scene' &&
      a.assetType !== 'audio' &&
      a.assetType !== 'particles' &&
      a.animationPreset !== 'falling_snow' &&
      a.animationPreset !== 'falling_confetti' &&
      a.animationPreset !== 'sparkle'
  );

  // Drag handler for Admin Scene Editor
  const startLayerDrag = (e: React.PointerEvent, asset: CelebrationAsset) => {
    if (mode !== 'editor' || !onDragLayer) return;
    e.preventDefault();
    e.stopPropagation();
    onSelectLayer?.(asset.id);
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const startClientX = e.clientX;
    const startClientY = e.clientY;
    const origX = asset.positionX;
    const origY = asset.positionY;

    const handleMove = (mv: PointerEvent) => {
      const dxPct = ((mv.clientX - startClientX) / Math.max(1, rect.width)) * 100;
      const dyPct = ((mv.clientY - startClientY) / Math.max(1, rect.height)) * 100;
      const nextX = Math.round(Math.max(-35, Math.min(135, origX + dxPct)) * 10) / 10;
      const nextY = Math.round(Math.max(-15, Math.min(115, origY + dyPct)) * 10) / 10;
      onDragLayer(asset.id, nextX, nextY);
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const scaleAdjust =
    activeViewport === 'mobile'
      ? event.sceneConfig?.mobileConfig?.scaleMultiplier ?? 1
      : activeViewport === 'tablet'
      ? event.sceneConfig?.tabletConfig?.scaleMultiplier ?? 1
      : event.sceneConfig?.desktopConfig?.scaleMultiplier ?? 1;

  const bgOverlayOpacity = event.sceneConfig?.backgroundConfig?.overlayOpacity ?? 0.08;
  const occasionBadge = event.sceneConfig?.backgroundConfig?.showOccasionTag
    ? event.sceneConfig?.backgroundConfig?.occasionBadgeText || event.eventName
    : '';

  return (
    <div
      ref={stageRef}
      onMouseEnter={() => setStageHovered(true)}
      onMouseLeave={() => setStageHovered(false)}
      className={`celeb-stage relative w-full h-full overflow-hidden select-none ${className}`}
      style={{
        backgroundColor: event.sceneConfig?.backgroundConfig?.baseColor || '#081229',
      }}
      aria-label={`${event.eventName} Seasonal Scene`}
    >
      {/* 1. Stationary Background Layer(s) / Main Scene Artwork */}
      {baseBackgroundLayers.map((bg) => {
        const isSingleMotion =
          event.workflowMode === 'single' &&
          bg.animationPreset !== 'none' &&
          bg.animationPreset !== 'falling_snow' &&
          bg.animationPreset !== 'falling_confetti' &&
          bg.animationPreset !== 'sparkle';

        if (bg.assetFormat === 'mp4' || bg.assetFormat === 'webm') {
          return (
            <video
              key={bg.id}
              src={bg.storageUrl}
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 w-full h-full object-cover object-center"
              style={{ opacity: bg.opacity ?? 1 }}
            />
          );
        }

        return (
          <img
            key={bg.id}
            src={bg.storageUrl}
            alt={bg.assetName || event.eventName}
            draggable={false}
            className={`absolute inset-0 w-full h-full object-cover object-center ${
              isSingleMotion ? 'celeb-layer-animated' : ''
            }`}
            style={{
              opacity: bg.opacity ?? 1,
              objectPosition:
                activeViewport === 'mobile'
                  ? event.sceneConfig?.mobileConfig?.objectPosition || 'center center'
                  : event.sceneConfig?.desktopConfig?.objectPosition || 'center center',
              transform: isSingleMotion ? undefined : `scale(${bg.scale || 1})`,
              animationName: isSingleMotion
                ? bg.animationPreset === 'parallax' || bg.animationPreset === 'float'
                  ? 'celebParallaxDrift'
                  : undefined
                : undefined,
              animationDuration: isSingleMotion
                ? `${Math.max(4, (bg.animationConfig?.duration || 16) / speedMult)}s`
                : undefined,
              animationIterationCount: isSingleMotion ? 'infinite' : undefined,
              animationPlayState: isSingleMotion
                ? effectivePlaying && scrubSeconds === null
                  ? 'running'
                  : 'paused'
                : undefined,
            }}
          />
        );
      })}

      {/* 2. Soft Ambient Atmospheric Blending Layer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            event.sceneConfig?.backgroundConfig?.gradientOverlay ||
            `radial-gradient(ellipse 80% 70% at 50% 45%, rgba(8, 15, 29, ${bgOverlayOpacity * 0.4}) 0%, rgba(8, 15, 29, ${bgOverlayOpacity}) 100%)`,
          mixBlendMode:
            event.sceneConfig?.backgroundConfig?.blendMode &&
            event.sceneConfig.backgroundConfig.blendMode !== 'normal'
              ? event.sceneConfig.backgroundConfig.blendMode
              : undefined,
          zIndex: 1,
        }}
      />

      {/* 3. Foreground Landscapes, Animated Characters & Decorative Objects */}
      {motionObjectLayers.map((asset) => {
        const isSelected = mode === 'editor' && selectedLayerId === asset.id;
        const style = resolveAnimationStyle(
          asset.animationPreset,
          asset.animationConfig,
          asset,
          speedMult,
          effectivePlaying,
          scrubSeconds,
          stageHovered,
          scaleAdjust
        );

        return (
          <div
            key={asset.id}
            onPointerDown={(e) => startLayerDrag(e, asset)}
            onClick={(e) => {
              if (mode === 'editor') {
                e.stopPropagation();
                onSelectLayer?.(asset.id);
              }
            }}
            className={`celeb-layer-animated ${
              mode === 'editor'
                ? 'cursor-move'
                : 'pointer-events-none'
            } ${isSelected ? 'ring-2 ring-[#38BDF8] ring-offset-2 ring-offset-transparent rounded-lg' : ''}`}
            style={style}
          >
            {asset.assetFormat === 'mp4' || asset.assetFormat === 'webm' ? (
              <video
                src={asset.storageUrl}
                autoPlay
                loop
                muted
                playsInline
                className="w-full h-full object-contain pointer-events-none"
              />
            ) : (
              <img
                src={asset.storageUrl}
                alt={asset.assetName}
                draggable={false}
                className="w-full h-full object-contain drop-shadow-[0_6px_16px_rgba(4,10,24,0.45)] pointer-events-none"
              />
            )}
          </div>
        );
      })}

      {/* 4. Hardware-Friendly Canvas Particle Layers (Falling Snow, Confetti, Sparkles) */}
      {particleLayers.map((p) => {
        const canvasMode: 'falling_snow' | 'falling_confetti' | 'sparkle' =
          p.animationPreset === 'falling_confetti'
            ? 'falling_confetti'
            : p.animationPreset === 'sparkle'
            ? 'sparkle'
            : 'falling_snow';

        return (
          <div
            key={p.id}
            className="pointer-events-none absolute inset-0"
            style={{ zIndex: Math.max(5, p.layerOrder || 8) }}
          >
            <SeasonalParticleCanvas
              mode={canvasMode}
              particleCount={p.animationConfig?.particleCount ?? 60}
              speed={(p.animationConfig?.speed ?? 1) * speedMult}
              opacity={p.opacity ?? 0.92}
              playing={effectivePlaying}
              colorPalette={p.animationConfig?.colorPalette}
            />
          </div>
        );
      })}

      {/* 5. Optional Subtle Occasion Pill (Only if explicitly enabled by Admin) */}
      {occasionBadge && (
        <div
          className="pointer-events-none absolute bottom-3 left-3.5 z-20 px-3 py-1 rounded-full bg-[#081020]/70 backdrop-blur-md border border-white/15 text-[11px] font-semibold text-white/95 tracking-wide shadow-lg"
        >
          {occasionBadge}
        </div>
      )}

      {/* 6. Optional Opt-in Celebration Audio Control */}
      {event.soundEffectUrl && (
        <>
          <audio ref={audioRef} src={event.soundEffectUrl} loop preload="none" />
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="absolute bottom-3 right-3 z-20 w-8 h-8 rounded-full bg-[#081020]/70 hover:bg-[#081020]/90 border border-white/15 text-white flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer"
            title={soundEnabled ? 'Mute celebration ambience' : 'Play celebration ambience'}
            aria-label={soundEnabled ? 'Mute celebration ambience' : 'Play celebration ambience'}
          >
            {soundEnabled ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
          </button>
        </>
      )}
    </div>
  );
};
