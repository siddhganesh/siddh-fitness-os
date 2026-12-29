'use client';

import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type MascotMood = 'wave' | 'flex' | 'lift' | 'cheer' | 'sleepy';

const CHEER_LINES = [
  'Chalo Siddh! Aaj ek clean session.',
  'Protein & paani yaad rakhna 💪',
  'Kal ka gap aaj cover karte hain!',
  'Slow lean bulk → 2028 stage ready.',
  'Form crisp, ego zero.',
];

interface FitnessMascotProps {
  mood?: MascotMood;
  className?: string;
}

/**
 * Friendly animated vector gym buddy character ("Mini Coach")
 * Styled strictly in Vanilla Custard (#FFF9EB), Misty Sage (#9FB2AC), and Bloodstone (#5D0D18).
 */
export function FitnessMascot({ mood = 'wave', className = '' }: FitnessMascotProps) {
  const reduceMotion = useReducedMotion();
  const [tapCount, setTapCount] = useState(0);
  const [showBubble, setShowBubble] = useState(false);

  const activeMood: MascotMood = showBubble ? 'flex' : mood;
  const line = CHEER_LINES[tapCount % CHEER_LINES.length];

  const handleTap = () => {
    setTapCount((c) => c + 1);
    setShowBubble(true);
    setTimeout(() => setShowBubble(false), 2600);
  };

  return (
    <div className={`relative flex items-center gap-2 shrink-0 select-none ${className}`}>
      {showBubble && (
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="hidden sm:block max-w-[180px] rounded-2xl rounded-br-sm bg-[var(--accent-primary)] text-[var(--accent-primary-ink)] px-3 py-2 text-[11px] font-bold leading-snug shadow-md"
        >
          {line}
        </motion.div>
      )}

      <button
        type="button"
        onClick={handleTap}
        aria-label="Tap gym buddy mascot for motivation"
        title="Tap me!"
        className="relative group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)] rounded-full"
      >
        <motion.svg
          viewBox="0 0 120 120"
          className="w-20 h-20 sm:w-24 sm:h-24 drop-shadow-sm"
          animate={
            reduceMotion
              ? undefined
              : {
                  y: [0, -4, 0],
                }
          }
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Soft Sage Halo Circle */}
          <circle cx="60" cy="60" r="54" fill="#9FB2AC" fillOpacity="0.32" />
          <circle cx="60" cy="60" r="46" fill="#9FB2AC" fillOpacity="0.22" />

          {/* Sparkles when flexing/cheering */}
          {(activeMood === 'flex' || activeMood === 'cheer') && (
            <motion.g
              animate={reduceMotion ? undefined : { opacity: [0.4, 1, 0.4], scale: [0.9, 1.12, 0.9] }}
              transition={{ duration: 1.4, repeat: Infinity }}
              style={{ transformOrigin: '60px 26px' }}
            >
              <path d="M22 28 L24 33 L29 35 L24 37 L22 42 L20 37 L15 35 L20 33 Z" fill="#5D0D18" />
              <path d="M98 24 L100 28 L104 30 L100 32 L98 36 L96 32 L92 30 L96 28 Z" fill="#5D0D18" />
            </motion.g>
          )}

          {/* Left Arm */}
          <motion.g
            style={{ transformOrigin: '36px 70px' }}
            animate={
              reduceMotion
                ? undefined
                : activeMood === 'flex'
                ? { rotate: [0, -18, 0] }
                : activeMood === 'lift'
                ? { rotate: [0, -28, 0] }
                : { rotate: [0, -8, 0] }
            }
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M36 68 Q22 64 20 50" stroke="#5D0D18" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="20" cy="48" r="6" fill="#FFF9EB" stroke="#5D0D18" strokeWidth="3" />
            {activeMood === 'lift' && (
              <g>
                <rect x="8" y="42" width="6" height="12" rx="2" fill="#5D0D18" />
                <rect x="26" y="42" width="6" height="12" rx="2" fill="#5D0D18" />
              </g>
            )}
          </motion.g>

          {/* Right Arm (Waves or Flexes!) */}
          <motion.g
            style={{ transformOrigin: '84px 70px' }}
            animate={
              reduceMotion
                ? undefined
                : activeMood === 'wave'
                ? { rotate: [0, 22, -6, 22, 0] }
                : { rotate: [0, 18, 0] }
            }
            transition={{ duration: activeMood === 'wave' ? 2.1 : 1.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path d="M84 68 Q98 64 100 48" stroke="#5D0D18" strokeWidth="10" strokeLinecap="round" fill="none" />
            <circle cx="100" cy="46" r="6" fill="#FFF9EB" stroke="#5D0D18" strokeWidth="3" />
            {activeMood === 'lift' && (
              <g>
                <rect x="88" y="40" width="6" height="12" rx="2" fill="#5D0D18" />
                <rect x="106" y="40" width="6" height="12" rx="2" fill="#5D0D18" />
              </g>
            )}
          </motion.g>

          {/* Cute Rounded Torso (Tank Top in Bloodstone!) */}
          <rect x="35" y="56" width="50" height="42" rx="18" fill="#5D0D18" />
          {/* Little Cream Tank Stripe / SF Mark */}
          <text
            x="60"
            y="84"
            textAnchor="middle"
            fill="#FFF9EB"
            fontSize="14"
            fontWeight="800"
            fontFamily="sans-serif"
            letterSpacing="0.5"
          >
            SF
          </text>

          {/* Feet */}
          <ellipse cx="48" cy="100" rx="8" ry="5" fill="#5D0D18" />
          <ellipse cx="72" cy="100" rx="8" ry="5" fill="#5D0D18" />

          {/* Head */}
          <circle cx="60" cy="40" r="24" fill="#FFF9EB" stroke="#5D0D18" strokeWidth="3.5" />

          {/* Cute Athletic Headband in Bloodstone */}
          <path d="M37 33 Q60 25 83 33 L82 40 Q60 32 38 40 Z" fill="#5D0D18" />
          <path d="M81 36 Q90 34 92 42" stroke="#5D0D18" strokeWidth="3.5" strokeLinecap="round" fill="none" />

          {/* Rosy Sage-Warm Cheeks */}
          <circle cx="47" cy="49" r="3.5" fill="#9FB2AC" fillOpacity="0.65" />
          <circle cx="73" cy="49" r="3.5" fill="#9FB2AC" fillOpacity="0.65" />

          {/* Eyes (Blink smoothly) */}
          <motion.g
            style={{ transformOrigin: '60px 44px' }}
            animate={reduceMotion ? undefined : { scaleY: [1, 1, 0.1, 1, 1] }}
            transition={{ duration: 4.2, times: [0, 0.46, 0.5, 0.54, 1], repeat: Infinity }}
          >
            <circle cx="52" cy="44" r="3" fill="#2B1115" />
            <circle cx="68" cy="44" r="3" fill="#2B1115" />
          </motion.g>

          {/* Happy Smile */}
          <path
            d="M54 51 Q60 56 66 51"
            stroke="#5D0D18"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />

          {/* Sleepy Zzz */}
          {activeMood === 'sleepy' && (
            <text x="86" y="24" fill="#5D0D18" fontSize="12" fontWeight="800">
              zZ
            </text>
          )}
        </motion.svg>
      </button>
    </div>
  );
}
