import React from 'react';
import type { DoodleAnimationState, DoodleEffectsConfig } from '../../types/doodleEvents';

interface NotutorrMascotsStageProps {
  state: DoodleAnimationState;
  effects: DoodleEffectsConfig;
  accentPrimary?: string;
  accentSecondary?: string;
  glowColor?: string;
  paused?: boolean;
}

/**
 * Permanent Notutorr 3D-shaded Cartoon Student Mascot Trio:
 *  - Left:   Male student wearing royal blue hoodie ('N' crest)
 *  - Center: Female student wearing cream sweater, glasses & pink scarf
 *  - Right:  Male student wearing dark blue hoodie with party popper
 *
 * Designed with transparent background, GPU-friendly CSS transforms,
 * independent animation states (idle, greeting, celebration, interactive, static),
 * and automatic pause when offscreen or tab inactive.
 */
export const NotutorrMascotsStage: React.FC<NotutorrMascotsStageProps> = ({
  state,
  effects,
  accentPrimary = '#38BDF8',
  accentSecondary = '#F59E0B',
  glowColor = '#60A5FA',
  paused = false,
}) => {
  const isStatic = state === 'static';
  const isGreeting = state === 'greeting';
  const isCelebrating = state === 'celebration' || state === 'interactive';
  const isExcited = isGreeting || isCelebrating;
  const playState = paused || isStatic ? 'paused' : 'running';

  return (
    <div
      className="relative w-full h-full select-none pointer-events-none"
      style={{ ['--doodle-play' as any]: playState }}
    >
      <style>{`
        @keyframes ntDoodleBreathe {
          0%, 100% { transform: translateY(0px) scaleY(1); }
          50% { transform: translateY(-1.8px) scaleY(1.015); }
        }
        @keyframes ntDoodleJump {
          0%, 100% { transform: translateY(0px) scale(1); }
          35% { transform: translateY(-11px) scale(1.03); }
          55% { transform: translateY(-12px) scale(1.03); }
          80% { transform: translateY(1px) scale(0.98); }
        }
        @keyframes ntDoodleDance {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-7px) rotate(-4deg); }
          50% { transform: translateY(0px) rotate(0deg); }
          75% { transform: translateY(-7px) rotate(4deg); }
        }
        @keyframes ntDoodleWaveLeft {
          0%, 100% { transform: rotate(0deg); }
          30% { transform: rotate(-22deg); }
          60% { transform: rotate(10deg); }
        }
        @keyframes ntDoodleWaveRight {
          0%, 100% { transform: rotate(0deg); }
          30% { transform: rotate(22deg); }
          60% { transform: rotate(-10deg); }
        }
        @keyframes ntDoodleClapL {
          0%, 100% { transform: rotate(0deg) translateX(0px); }
          50% { transform: rotate(16deg) translateX(4px); }
        }
        @keyframes ntDoodleClapR {
          0%, 100% { transform: rotate(0deg) translateX(0px); }
          50% { transform: rotate(-16deg) translateX(-4px); }
        }
        @keyframes ntDoodleBlink {
          0%, 44%, 48%, 100% { transform: scaleY(1); }
          46% { transform: scaleY(0.1); }
        }
        @keyframes ntFireworkBurst {
          0% { transform: scale(0.2); opacity: 0; }
          25% { transform: scale(1.05); opacity: 1; }
          75% { transform: scale(1.18); opacity: 0.9; }
          100% { transform: scale(1.3); opacity: 0; }
        }
        @keyframes ntConfettiPop {
          0% { transform: translate(0px, 14px) scale(0.3) rotate(0deg); opacity: 0; }
          20% { opacity: 1; }
          100% { transform: translate(var(--tx, 10px), var(--ty, -38px)) scale(1) rotate(220deg); opacity: 0; }
        }
        @keyframes ntSparkleTwinkle {
          0%, 100% { transform: scale(0.55) rotate(0deg); opacity: 0.35; }
          50% { transform: scale(1.15) rotate(25deg); opacity: 1; }
        }
        .nt-doodle-anim { animation-play-state: var(--doodle-play, running) !important; }
      `}</style>

      <svg
        viewBox="0 0 320 132"
        className="w-full h-full overflow-visible drop-shadow-[0_8px_18px_rgba(2,8,23,0.45)]"
        role="img"
        aria-label="Three Notutorr student mascots celebrating"
      >
        <defs>
          {/* 3D Skin & Shading Gradients */}
          <radialGradient id="ntSkinLight" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFE1C6" />
            <stop offset="70%" stopColor="#F3BA8E" />
            <stop offset="100%" stopColor="#D99668" />
          </radialGradient>
          <radialGradient id="ntSkinWarm" cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#F4C7A1" />
            <stop offset="70%" stopColor="#DC9B6B" />
            <stop offset="100%" stopColor="#B87648" />
          </radialGradient>

          {/* Character 1: Royal Blue Hoodie */}
          <linearGradient id="ntRoyalBlueHoodie" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#3B82F6" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>

          {/* Character 2: Cream Sweater & Pink Scarf */}
          <linearGradient id="ntCreamSweater" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFFDF7" />
            <stop offset="60%" stopColor="#FDECC8" />
            <stop offset="100%" stopColor="#EBD2A0" />
          </linearGradient>
          <linearGradient id="ntPinkScarf" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F9A8D4" />
            <stop offset="55%" stopColor="#F472B6" />
            <stop offset="100%" stopColor="#DB2777" />
          </linearGradient>

          {/* Character 3: Dark Blue Hoodie */}
          <linearGradient id="ntDarkBlueHoodie" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#2A4A8A" />
            <stop offset="55%" stopColor="#1E3A8A" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>

          {/* Hair */}
          <linearGradient id="ntHairDark" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#4B3429" />
            <stop offset="100%" stopColor="#1E1410" />
          </linearGradient>

          {/* Glowing Bottom Arc */}
          <linearGradient id="ntGlowArc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor={accentPrimary} stopOpacity="0" />
            <stop offset="22%" stopColor={accentPrimary} stopOpacity="0.95" />
            <stop offset="50%" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="78%" stopColor={accentSecondary} stopOpacity="0.95" />
            <stop offset="100%" stopColor={accentSecondary} stopOpacity="0" />
          </linearGradient>
          <filter id="ntSoftGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* FIREWORKS LAYER (behind mascots) */}
        {effects.fireworks && (isExcited || !isStatic) && (
          <g opacity={isExcited ? 1 : 0.42}>
            {/* Left Gold Burst */}
            <g transform="translate(36, 46)">
              <g
                className="nt-doodle-anim"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: isStatic ? 'none' : `ntFireworkBurst ${isExcited ? '1.9s' : '3.8s'} ease-out infinite`,
                }}
              >
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-4"
                    x2="0"
                    y2="-15"
                    stroke={accentSecondary}
                    strokeWidth="1.6"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.5" fill="#FEF08A" />
              </g>
            </g>

            {/* Top Center-Left Violet/Pink Burst */}
            <g transform="translate(106, 20)">
              <g
                className="nt-doodle-anim"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: isStatic ? 'none' : `ntFireworkBurst ${isExcited ? '2.1s' : '4.2s'} ease-out 0.4s infinite`,
                }}
              >
                {[0, 36, 72, 108, 144, 180, 216, 252, 288, 324].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-5"
                    x2="0"
                    y2="-17"
                    stroke="#F472B6"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.2" fill="#FBCFE8" />
              </g>
            </g>

            {/* Top Right Cyan/Violet Burst */}
            <g transform="translate(278, 28)">
              <g
                className="nt-doodle-anim"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: isStatic ? 'none' : `ntFireworkBurst ${isExcited ? '1.8s' : '3.6s'} ease-out 0.8s infinite`,
                }}
              >
                {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-4"
                    x2="0"
                    y2="-17"
                    stroke={deg % 60 === 0 ? accentPrimary : '#C084FC'}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    transform={`rotate(${deg})`}
                  />
                ))}
                <circle cx="0" cy="0" r="2.4" fill="#E0F2FE" />
              </g>
            </g>
          </g>
        )}

        {/* SPARKLES */}
        {effects.sparkles && (
          <g>
            {[
              { x: 64, y: 24, c: '#FDE047', d: '0s' },
              { x: 162, y: 18, c: '#38BDF8', d: '0.5s' },
              { x: 222, y: 24, c: '#F472B6', d: '1.1s' },
              { x: 294, y: 66, c: '#FDE047', d: '0.7s' },
            ].map((sp, i) => (
              <path
                key={i}
                d={`M ${sp.x} ${sp.y - 5} L ${sp.x + 1.5} ${sp.y - 1.5} L ${sp.x + 5} ${sp.y} L ${sp.x + 1.5} ${sp.y + 1.5} L ${sp.x} ${sp.y + 5} L ${sp.x - 1.5} ${sp.y + 1.5} L ${sp.x - 5} ${sp.y} L ${sp.x - 1.5} ${sp.y - 1.5} Z`}
                fill={sp.c}
                className="nt-doodle-anim"
                style={{
                  transformBox: 'fill-box',
                  transformOrigin: 'center',
                  animation: isStatic ? 'none' : `ntSparkleTwinkle 2.1s ease-in-out ${sp.d} infinite`,
                }}
              />
            ))}
          </g>
        )}

        {/* ================================================================= */}
        {/* MASCOT 1 (LEFT): MALE STUDENT — ROYAL BLUE HOODIE ('N' CREST)     */}
        {/* ================================================================= */}
        <g transform="translate(88, 70)">
          <g
            className="nt-doodle-anim"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center bottom',
              animation: isStatic
                ? 'none'
                : isGreeting
                ? 'ntDoodleJump 0.95s ease-in-out infinite'
                : isCelebrating
                ? 'ntDoodleDance 0.85s ease-in-out infinite'
                : 'ntDoodleBreathe 3.2s ease-in-out infinite',
            }}
          >
          {/* Left Raised Waving Arm */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '-16px 24px',
              animation: isStatic
                ? 'none'
                : isExcited
                ? 'ntDoodleWaveLeft 0.55s ease-in-out infinite'
                : 'ntDoodleWaveLeft 3.4s ease-in-out infinite',
            }}
          >
            <path d="M -16 25 C -28 18 -33 6 -30 -4" stroke="url(#ntRoyalBlueHoodie)" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="-30" cy="-6" r="5.5" fill="url(#ntSkinLight)" />
          </g>

          {/* Right Arm */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '16px 24px',
              animation: isStatic ? 'none' : isExcited ? 'ntDoodleWaveRight 0.6s ease-in-out infinite' : 'none',
            }}
          >
            <path d="M 16 25 C 26 20 30 12 28 3" stroke="url(#ntRoyalBlueHoodie)" strokeWidth="9.5" strokeLinecap="round" fill="none" />
            <circle cx="28" cy="1" r="5" fill="url(#ntSkinLight)" />
          </g>

          {/* Torso — Royal Blue Hoodie */}
          <path
            d="M -21 48 C -22 25 -15 16 0 16 C 15 16 22 25 21 48 Z"
            fill="url(#ntRoyalBlueHoodie)"
            stroke="#60A5FA"
            strokeOpacity="0.35"
            strokeWidth="1"
          />
          {/* Hoodie Collar & Strings */}
          <path d="M -10 18 Q 0 25 10 18" stroke="#1E40AF" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <line x1="-4" y1="22" x2="-4" y2="30" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="4" y1="22" x2="4" y2="30" stroke="#DBEAFE" strokeWidth="1.4" strokeLinecap="round" />
          {/* White 'N' Notutorr Emblem */}
          <text x="0" y="42" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="900" fontFamily="sans-serif">
            N
          </text>

          {/* Neck & Head */}
          <rect x="-4.5" y="10" width="9" height="8" rx="3" fill="#E3A57A" />
          <circle cx="-17" cy="-3" r="4" fill="url(#ntSkinLight)" />
          <circle cx="17" cy="-3" r="4" fill="url(#ntSkinLight)" />
          <ellipse cx="0" cy="-4" rx="17" ry="18" fill="url(#ntSkinLight)" />
          {/* 3D Cheek Blush */}
          <ellipse cx="-9.5" cy="1" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.28" />
          <ellipse cx="9.5" cy="1" rx="3.2" ry="1.8" fill="#FB7185" opacity="0.28" />
          {/* Styled Hair */}
          <path d="M -17 -6 C -18 -22 -4 -26 6 -23 C 16 -21 19 -12 16 -5 C 12 -12 6 -15 -2 -14 C -10 -13 -14 -10 -17 -6 Z" fill="url(#ntHairDark)" />
          <path d="M -12 -18 Q -1 -25 9 -18" stroke="#6B4F3B" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.55" />

          {/* Eyes (Laughing arcs during celebration, blinking in idle/greeting) */}
          {isCelebrating ? (
            <g stroke="#1E293B" strokeWidth="2.1" fill="none" strokeLinecap="round">
              <path d="M -9 -5 Q -6 -9 -3 -5" />
              <path d="M 3 -5 Q 6 -9 9 -5" />
            </g>
          ) : (
            <g
              className="nt-doodle-anim"
              style={{
                transformOrigin: '0px -5px',
                animation: isStatic ? 'none' : 'ntDoodleBlink 4s ease-in-out infinite',
              }}
            >
              <circle cx="-6" cy="-5" r="2.5" fill="#0F172A" />
              <circle cx="-5.2" cy="-5.8" r="0.85" fill="#FFFFFF" />
              <circle cx="6" cy="-5" r="2.5" fill="#0F172A" />
              <circle cx="6.8" cy="-5.8" r="0.85" fill="#FFFFFF" />
            </g>
          )}
          {/* Smile */}
          <path
            d={isExcited ? 'M -6 3 Q 0 11 6 3 Z' : 'M -5.5 3.5 Q 0 8.5 5.5 3.5'}
            fill={isExcited ? '#FFFFFF' : 'none'}
            stroke="#7C2D12"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          </g>
        </g>

        {/* ================================================================= */}
        {/* MASCOT 2 (CENTER): FEMALE STUDENT — CREAM SWEATER & PINK SCARF    */}
        {/* ================================================================= */}
        <g transform="translate(158, 72)">
          <g
            className="nt-doodle-anim"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center bottom',
              animation: isStatic
                ? 'none'
                : isCelebrating
                ? 'ntDoodleJump 0.9s ease-in-out 0.15s infinite'
                : 'ntDoodleBreathe 3.4s ease-in-out 0.4s infinite',
            }}
          >
          {/* Back Long Hair */}
          <path d="M -18 -5 C -23 12 -22 25 -15 32 L 15 32 C 22 25 23 12 18 -5 Z" fill="url(#ntHairDark)" />

          {/* Left Arm (Clapping in Greeting, Waving in Celebration) */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '-15px 24px',
              animation: isStatic
                ? 'none'
                : isGreeting
                ? 'ntDoodleClapL 0.45s ease-in-out infinite'
                : isCelebrating
                ? 'ntDoodleWaveLeft 0.6s ease-in-out infinite'
                : 'ntDoodleWaveLeft 3.8s ease-in-out 0.6s infinite',
            }}
          >
            <path d="M -15 24 C -25 18 -29 8 -25 -2" stroke="url(#ntCreamSweater)" strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="-25" cy="-4" r="5" fill="url(#ntSkinLight)" />
          </g>

          {/* Right Arm */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '15px 24px',
              animation: isStatic
                ? 'none'
                : isGreeting
                ? 'ntDoodleClapR 0.45s ease-in-out infinite'
                : isCelebrating
                ? 'ntDoodleWaveRight 0.6s ease-in-out infinite'
                : 'none',
            }}
          >
            <path d="M 15 24 C 25 18 29 8 25 -2" stroke="url(#ntCreamSweater)" strokeWidth="9" strokeLinecap="round" fill="none" />
            <circle cx="25" cy="-4" r="5" fill="url(#ntSkinLight)" />
          </g>

          {/* Torso — Cream Sweater */}
          <path
            d="M -19 46 C -20 25 -14 16 0 16 C 14 16 20 25 19 46 Z"
            fill="url(#ntCreamSweater)"
            stroke="#FDE68A"
            strokeWidth="1"
          />

          {/* Pink Scarf (Iconic Draped Collar + Hanging Tail) */}
          <path d="M -13 17 Q 0 26 13 17 Q 14 23 11 26 Q 0 31 -11 26 Q -14 23 -13 17 Z" fill="url(#ntPinkScarf)" />
          <path d="M 4 24 L 10 42 L 2 43 L -2 26 Z" fill="url(#ntPinkScarf)" />
          <path d="M -9 24 L -12 37 L -6 38 L -4 26 Z" fill="#F472B6" opacity="0.92" />

          {/* Neck & Head */}
          <rect x="-4" y="10" width="8" height="7" rx="3" fill="#E3A57A" />
          <ellipse cx="0" cy="-4" rx="16.5" ry="17.5" fill="url(#ntSkinLight)" />
          {/* Soft Blush */}
          <ellipse cx="-9.5" cy="1" rx="3" ry="1.7" fill="#FB7185" opacity="0.32" />
          <ellipse cx="9.5" cy="1" rx="3" ry="1.7" fill="#FB7185" opacity="0.32" />

          {/* Front Hair Bangs */}
          <path d="M -17 -5 C -17 -22 0 -25 12 -20 C 17 -16 18 -9 17 -4 C 12 -11 7 -15 0 -13 C -7 -15 -13 -11 -17 -5 Z" fill="url(#ntHairDark)" />

          {/* Round Glasses */}
          <g stroke="#334155" strokeWidth="1.5" fill="rgba(255,255,255,0.18)">
            <circle cx="-6.2" cy="-4.5" r="4.8" />
            <circle cx="6.2" cy="-4.5" r="4.8" />
            <line x1="-1.4" y1="-4.5" x2="1.4" y2="-4.5" />
          </g>

          {/* Eyes */}
          {isCelebrating ? (
            <g stroke="#0F172A" strokeWidth="1.9" fill="none" strokeLinecap="round">
              <path d="M -8.5 -4.5 Q -6.2 -7.5 -3.8 -4.5" />
              <path d="M 3.8 -4.5 Q 6.2 -7.5 8.5 -4.5" />
            </g>
          ) : (
            <g
              className="nt-doodle-anim"
              style={{
                transformOrigin: '0px -4.5px',
                animation: isStatic ? 'none' : 'ntDoodleBlink 3.6s ease-in-out 0.9s infinite',
              }}
            >
              <circle cx="-6.2" cy="-4.5" r="2.2" fill="#0F172A" />
              <circle cx="-5.5" cy="-5.2" r="0.75" fill="#FFFFFF" />
              <circle cx="6.2" cy="-4.5" r="2.2" fill="#0F172A" />
              <circle cx="6.9" cy="-5.2" r="0.75" fill="#FFFFFF" />
            </g>
          )}

          {/* Joyful Smile */}
          <path
            d={isExcited ? 'M -5.5 3 Q 0 10 5.5 3 Z' : 'M -5 3.5 Q 0 8 5 3.5'}
            fill={isExcited ? '#FFFFFF' : 'none'}
            stroke="#9D174D"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          </g>
        </g>

        {/* ================================================================= */}
        {/* MASCOT 3 (RIGHT): MALE STUDENT — DARK BLUE HOODIE + PARTY POPPER  */}
        {/* ================================================================= */}
        <g transform="translate(228, 70)">
          <g
            className="nt-doodle-anim"
            style={{
              transformBox: 'fill-box',
              transformOrigin: 'center bottom',
              animation: isStatic
                ? 'none'
                : isCelebrating
                ? 'ntDoodleDance 0.85s ease-in-out 0.25s infinite'
                : 'ntDoodleBreathe 3.1s ease-in-out 0.8s infinite',
            }}
          >
          {/* Left Arm Holding Party Popper */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '-16px 24px',
              animation: isStatic ? 'none' : isExcited ? 'ntDoodleWaveLeft 0.65s ease-in-out infinite' : 'none',
            }}
          >
            <path d="M -16 25 C -26 20 -29 10 -25 2" stroke="url(#ntDarkBlueHoodie)" strokeWidth="9.5" strokeLinecap="round" fill="none" />
            <circle cx="-25" cy="1" r="5" fill="url(#ntSkinWarm)" />
            {/* Party Popper Cone */}
            {effects.partyPopper && (
              <g transform="translate(-27, -6) rotate(-25)">
                <polygon points="0,10 -5,-6 5,-6" fill="#F59E0B" stroke="#FEF08A" strokeWidth="0.9" />
                <line x1="-3.5" y1="-1" x2="3.5" y2="-1" stroke="#EF4444" strokeWidth="1.4" />
                <line x1="-2.2" y1="4" x2="2.2" y2="4" stroke="#38BDF8" strokeWidth="1.4" />
              </g>
            )}
          </g>

          {/* Right Waving Arm */}
          <g
            className="nt-doodle-anim"
            style={{
              transformOrigin: '16px 24px',
              animation: isStatic
                ? 'none'
                : isExcited
                ? 'ntDoodleWaveRight 0.55s ease-in-out infinite'
                : 'ntDoodleWaveRight 3.6s ease-in-out 1.1s infinite',
            }}
          >
            <path d="M 16 25 C 27 18 32 7 29 -3" stroke="url(#ntDarkBlueHoodie)" strokeWidth="9.5" strokeLinecap="round" fill="none" />
            <circle cx="29" cy="-5" r="5.2" fill="url(#ntSkinWarm)" />
          </g>

          {/* Torso — Dark Blue Hoodie */}
          <path
            d="M -21 48 C -22 25 -15 16 0 16 C 15 16 22 25 21 48 Z"
            fill="url(#ntDarkBlueHoodie)"
            stroke="#38BDF8"
            strokeOpacity="0.3"
            strokeWidth="1"
          />
          <path d="M -9 18 Q 0 25 9 18" stroke="#0F172A" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <line x1="-3.5" y1="22" x2="-3.5" y2="31" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="3.5" y1="22" x2="3.5" y2="31" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />

          {/* Neck & Head */}
          <rect x="-4.5" y="10" width="9" height="8" rx="3" fill="#C9885B" />
          <circle cx="-17" cy="-3" r="4" fill="url(#ntSkinWarm)" />
          <circle cx="17" cy="-3" r="4" fill="url(#ntSkinWarm)" />
          <ellipse cx="0" cy="-4" rx="17" ry="18" fill="url(#ntSkinWarm)" />

          {/* Friendly Trim Beard */}
          <path d="M -15 0 C -15 12 -7 16 0 16 C 7 16 15 12 15 0 C 12 7 7 10 0 10 C -7 10 -12 7 -15 0 Z" fill="#291D18" opacity="0.88" />
          {/* Hair */}
          <path d="M -17 -5 C -18 -21 -5 -26 7 -23 C 16 -20 19 -12 17 -4 C 13 -12 5 -15 -3 -14 C -11 -13 -14 -10 -17 -5 Z" fill="url(#ntHairDark)" />

          {/* Eyes */}
          {isCelebrating ? (
            <g stroke="#0F172A" strokeWidth="2.1" fill="none" strokeLinecap="round">
              <path d="M -9 -5 Q -6 -9 -3 -5" />
              <path d="M 3 -5 Q 6 -9 9 -5" />
            </g>
          ) : (
            <g
              className="nt-doodle-anim"
              style={{
                transformOrigin: '0px -5px',
                animation: isStatic ? 'none' : 'ntDoodleBlink 4.3s ease-in-out 1.4s infinite',
              }}
            >
              <circle cx="-6" cy="-5" r="2.4" fill="#0F172A" />
              <circle cx="-5.2" cy="-5.8" r="0.8" fill="#FFFFFF" />
              <circle cx="6" cy="-5" r="2.4" fill="#0F172A" />
              <circle cx="6.8" cy="-5.8" r="0.8" fill="#FFFFFF" />
            </g>
          )}
          {/* Smile */}
          <path
            d={isExcited ? 'M -5.5 2.5 Q 0 9.5 5.5 2.5 Z' : 'M -5 3 Q 0 7.5 5 3'}
            fill="#FFFFFF"
            stroke="#431407"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          </g>
        </g>

        {/* CONFETTI PARTICLES (Greeting & Celebration Bursts) */}
        {effects.confetti && isExcited && !isStatic && (
          <g>
            {[
              { x: 196, y: 58, tx: '-26px', ty: '-44px', c: '#F59E0B', d: '0s' },
              { x: 198, y: 58, tx: '-8px', ty: '-52px', c: '#EC4899', d: '0.15s' },
              { x: 200, y: 58, tx: '12px', ty: '-48px', c: '#38BDF8', d: '0.28s' },
              { x: 202, y: 58, tx: '28px', ty: '-38px', c: '#22C55E', d: '0.1s' },
              { x: 120, y: 52, tx: '-20px', ty: '-36px', c: '#A855F7', d: '0.22s' },
              { x: 158, y: 48, tx: '14px', ty: '-42px', c: '#FACC15', d: '0.35s' },
            ].map((cf, i) => (
              <rect
                key={i}
                x={cf.x}
                y={cf.y}
                width="5.5"
                height="3.2"
                rx="1"
                fill={cf.c}
                className="nt-doodle-anim"
                style={{
                  ['--tx' as any]: cf.tx,
                  ['--ty' as any]: cf.ty,
                  animation: `ntConfettiPop 1.35s cubic-bezier(0.16, 1, 0.3, 1) ${cf.d} infinite`,
                }}
              />
            ))}
          </g>
        )}

        {/* LUMINOUS GLOWING ARC UNDER MASCOTS (matches reference banner look) */}
        {effects.glowingArc && (
          <g filter="url(#ntSoftGlow)">
            <path
              d="M 54 114 Q 160 128 266 112"
              fill="none"
              stroke="url(#ntGlowArc)"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
            <ellipse cx="160" cy="118" rx="92" ry="6" fill={glowColor} opacity="0.22" />
          </g>
        )}
      </svg>
    </div>
  );
};
