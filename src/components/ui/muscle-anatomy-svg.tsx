'use client';

import React, { useState } from 'react';
import type { MuscleGroup } from '@/types';
import { cn } from '@/lib/utils';

interface MuscleAnatomySvgProps {
  selectedMuscle?: MuscleGroup | 'All';
  onSelectMuscle?: (muscle: MuscleGroup) => void;
  intensityMap?: Partial<Record<MuscleGroup, number>>;
  className?: string;
}

function fillForMuscle(
  muscle: MuscleGroup,
  selected: MuscleGroup | 'All' | undefined,
  intensityMap?: Partial<Record<MuscleGroup, number>>
): string {
  if (selected && selected !== 'All' && selected === muscle) return '#5D0D18';
  if (intensityMap) {
    const val = intensityMap[muscle] ?? 0;
    if (val >= 0.75) return '#5D0D18';
    if (val >= 0.45) return '#8B3A45';
    if (val >= 0.15) return '#9FB2AC';
    return '#DFE6E3';
  }
  return '#CBD6D2';
}

export function MuscleAnatomySvg({
  selectedMuscle,
  onSelectMuscle,
  intensityMap,
  className,
}: MuscleAnatomySvgProps) {
  const [hovered, setHovered] = useState<MuscleGroup | null>(null);

  const interact = (muscle: MuscleGroup) => ({
    onClick: () => onSelectMuscle?.(muscle),
    onMouseEnter: () => setHovered(muscle),
    onMouseLeave: () => setHovered(null),
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': muscle,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelectMuscle?.(muscle);
      }
    },
    fill: fillForMuscle(muscle, selectedMuscle, intensityMap),
    className:
      'transition-colors duration-150 cursor-pointer stroke-[#FFF9EB] stroke-[1.6] hover:opacity-85 focus:outline-none',
  });

  return (
    <div className={cn('flex flex-col items-center gap-3', className)}>
      <div className="grid grid-cols-2 gap-4 w-full max-w-md">
        {/* FRONT VIEW */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            Front
          </span>
          <svg viewBox="0 0 180 340" className="w-full max-w-[180px] h-auto" aria-label="Anterior muscle map">
            <circle cx="90" cy="28" r="18" fill="#E6ECE9" stroke="#9FB2AC" strokeWidth="1.5" />
            <rect x="81" y="45" width="18" height="12" rx="4" fill="#E6ECE9" />
            <path d="M62 62 L81 52 L99 52 L118 62 L106 72 L74 72 Z" {...interact('Traps')} />
            <ellipse cx="52" cy="76" rx="13" ry="15" {...interact('Front Delts')} />
            <ellipse cx="128" cy="76" rx="13" ry="15" {...interact('Front Delts')} />
            <path d="M38 72 Q35 84 44 92 L50 82 Z" {...interact('Lateral Delts')} />
            <path d="M142 72 Q145 84 136 92 L130 82 Z" {...interact('Lateral Delts')} />
            <path d="M60 72 L90 70 L90 83 L59 86 Z" {...interact('Upper Chest')} />
            <path d="M120 72 L90 70 L90 83 L121 86 Z" {...interact('Upper Chest')} />
            <path d="M58 86 L90 83 L90 100 L60 102 Z" {...interact('Middle Chest')} />
            <path d="M122 86 L90 83 L90 100 L120 102 Z" {...interact('Middle Chest')} />
            <path d="M61 102 L90 100 L90 110 L65 109 Z" {...interact('Lower Chest')} />
            <path d="M119 102 L90 100 L90 110 L115 109 Z" {...interact('Lower Chest')} />
            <rect x="35" y="92" width="16" height="36" rx="8" {...interact('Biceps')} />
            <rect x="129" y="92" width="16" height="36" rx="8" {...interact('Biceps')} />
            <path d="M33 130 L48 130 L44 172 L30 170 Z" {...interact('Forearms')} />
            <path d="M132 130 L147 130 L150 170 L136 172 Z" {...interact('Forearms')} />
            <rect x="74" y="112" width="32" height="54" rx="6" {...interact('Abdominals')} />
            <path d="M61 112 L74 114 L74 162 L63 158 Z" {...interact('Obliques')} />
            <path d="M119 112 L106 114 L106 162 L117 158 Z" {...interact('Obliques')} />
            <path d="M60 170 L88 170 L86 244 L64 242 Z" {...interact('Quadriceps')} />
            <path d="M92 170 L120 170 L116 242 L94 244 Z" {...interact('Quadriceps')} />
            <ellipse cx="75" cy="249" rx="10" ry="7" fill="#E6ECE9" />
            <ellipse cx="105" cy="249" rx="10" ry="7" fill="#E6ECE9" />
            <path d="M65 258 L84 258 L81 312 L68 312 Z" {...interact('Calves')} />
            <path d="M96 258 L115 258 L112 312 L99 312 Z" {...interact('Calves')} />
          </svg>
        </div>

        {/* BACK VIEW */}
        <div className="flex flex-col items-center">
          <span className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-secondary)]">
            Back
          </span>
          <svg viewBox="0 0 180 340" className="w-full max-w-[180px] h-auto" aria-label="Posterior muscle map">
            <circle cx="90" cy="28" r="18" fill="#E6ECE9" stroke="#9FB2AC" strokeWidth="1.5" />
            <path d="M68 55 L90 48 L112 55 L106 82 L90 92 L74 82 Z" {...interact('Traps')} />
            <ellipse cx="52" cy="76" rx="13" ry="14" {...interact('Rear Delts')} />
            <ellipse cx="128" cy="76" rx="13" ry="14" {...interact('Rear Delts')} />
            <path d="M64 82 L90 92 L116 82 L110 112 L70 112 Z" {...interact('Upper Back')} />
            <path d="M72 112 L108 112 L105 136 L75 136 Z" {...interact('Middle Back')} />
            <path d="M55 92 L72 100 L74 148 L59 138 Z" {...interact('Lats')} />
            <path d="M125 92 L108 100 L106 148 L121 138 Z" {...interact('Lats')} />
            <path d="M74 136 L106 136 L108 164 L72 164 Z" {...interact('Lower Back')} />
            <rect x="35" y="92" width="16" height="36" rx="8" {...interact('Triceps')} />
            <rect x="129" y="92" width="16" height="36" rx="8" {...interact('Triceps')} />
            <path d="M33 130 L48 130 L44 172 L30 170 Z" {...interact('Forearms')} />
            <path d="M132 130 L147 130 L150 170 L136 172 Z" {...interact('Forearms')} />
            <ellipse cx="76" cy="180" rx="16" ry="17" {...interact('Glutes')} />
            <ellipse cx="104" cy="180" rx="16" ry="17" {...interact('Glutes')} />
            <path d="M61 198 L87 198 L85 246 L65 246 Z" {...interact('Hamstrings')} />
            <path d="M93 198 L119 198 L115 246 L95 246 Z" {...interact('Hamstrings')} />
            <ellipse cx="74" cy="276" rx="11" ry="22" {...interact('Calves')} />
            <ellipse cx="106" cy="276" rx="11" ry="22" {...interact('Calves')} />
          </svg>
        </div>
      </div>

      <div className="min-h-6 text-xs text-[var(--text-secondary)]">
        {hovered ? (
          <span>
            Muscle: <strong className="text-[var(--accent-primary)]">{hovered}</strong>
          </span>
        ) : selectedMuscle && selectedMuscle !== 'All' ? (
          <span>
            Selected: <strong className="text-[var(--accent-primary)]">{selectedMuscle}</strong>
          </span>
        ) : (
          <span>Tap any muscle to filter exercises</span>
        )}
      </div>
    </div>
  );
}
