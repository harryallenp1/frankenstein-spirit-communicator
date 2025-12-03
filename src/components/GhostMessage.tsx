'use client';

import React from 'react';
import { Message } from '../lib/types';
import { formatSimpleGothicTime } from '../utils/time-utils';
import { GlitchEffect } from './GlitchEffect';
import { useGlitch } from '../hooks/useGlitch';

interface GhostMessageProps {
  message: Message;
}

export function GhostMessage({ message }: GhostMessageProps) {
  const { effect } = useGlitch();
  const mood = message.mood || 'cryptic';

  const getMoodColor = () => {
    switch (mood) {
      case 'angry':
        return 'text-red-400';
      case 'playful':
        return 'text-purple-400';
      case 'melancholic':
        return 'text-blue-400';
      case 'cryptic':
        return 'text-yellow-400';
      case 'dormant':
        return 'text-gray-600';
      default:
        return 'text-gray-400';
    }
  };

  const getMoodBorder = () => {
    switch (mood) {
      case 'angry':
        return 'border-red-900/50';
      case 'playful':
        return 'border-purple-900/50';
      case 'melancholic':
        return 'border-blue-900/50';
      case 'cryptic':
        return 'border-yellow-900/50';
      case 'dormant':
        return 'border-gray-900/50';
      default:
        return 'border-gray-900/50';
    }
  };

  const getMoodIcon = () => {
    switch (mood) {
      case 'angry':
        return '👻💢';
      case 'playful':
        return '👻✨';
      case 'melancholic':
        return '👻💧';
      case 'cryptic':
        return '👻🔮';
      case 'dormant':
        return '👻💤';
      default:
        return '👻';
    }
  };

  return (
    <div className="flex justify-start mb-6 animate-slide-in-left" role="article" aria-label="Ghost message">
      <div className={`max-w-[85%] bg-black/70 backdrop-blur-sm rounded-2xl p-5 shadow-2xl border-2 ${getMoodBorder()} transition-all hover:shadow-3xl hover:scale-[1.02]`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-mono flex items-center gap-2">
            <span className={`${getMoodColor()} text-xl animate-pulse-subtle`}>{getMoodIcon()}</span>
            <span className="text-gray-400 font-semibold">The Spirit</span>
          </span>
          <span className="text-xs text-gray-600 font-mono ml-2">
            {formatSimpleGothicTime(message.timestamp)}
          </span>
        </div>
        <GlitchEffect
          intensity={effect.colorShift}
          mood={mood}
          effect={effect}
        >
          <p className={`${getMoodColor()} whitespace-pre-wrap break-words font-serif italic text-lg leading-relaxed`}>
            {message.content}
          </p>
        </GlitchEffect>
      </div>
    </div>
  );
}
