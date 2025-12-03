'use client';

import React, { ReactNode } from 'react';
import { MoodState, GlitchEffect as GlitchEffectType } from '../lib/types';

interface GlitchEffectProps {
  intensity: number;
  mood: MoodState;
  effect: GlitchEffectType;
  children: ReactNode;
}

export function GlitchEffect({ intensity, mood, effect, children }: GlitchEffectProps) {
  if (intensity === 0 || mood === 'dormant') {
    return <>{children}</>;
  }

  const style: React.CSSProperties = {
    position: 'relative',
    display: 'inline-block',
  };

  const glitchStyle: React.CSSProperties = {
    filter: `
      hue-rotate(${effect.colorShift}deg)
      contrast(${1 + effect.staticNoise / 200})
    `,
    animation: effect.flicker ? `flicker-${mood} 0.${10 - Math.floor(intensity / 10)}s infinite` : undefined,
  };

  return (
    <span style={style} className={`glitch-container glitch-${mood}`}>
      <span style={glitchStyle} className="glitch-content">
        {children}
      </span>
    </span>
  );
}
