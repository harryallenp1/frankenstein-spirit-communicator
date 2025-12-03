'use client';

import React from 'react';
import { MoodState } from '../lib/types';

interface MoodIndicatorProps {
  mood: MoodState;
}

export function MoodIndicator({ mood }: MoodIndicatorProps) {
  const getMoodDisplay = () => {
    switch (mood) {
      case 'angry':
        return {
          icon: '💢',
          label: 'Angry',
          color: 'text-red-500',
          bg: 'bg-red-500/20',
          description: 'The spirit rages with fury',
        };
      case 'playful':
        return {
          icon: '✨',
          label: 'Playful',
          color: 'text-purple-500',
          bg: 'bg-purple-500/20',
          description: 'The spirit is mischievous',
        };
      case 'melancholic':
        return {
          icon: '💧',
          label: 'Melancholic',
          color: 'text-blue-500',
          bg: 'bg-blue-500/20',
          description: 'The spirit mourns',
        };
      case 'cryptic':
        return {
          icon: '🔮',
          label: 'Cryptic',
          color: 'text-yellow-500',
          bg: 'bg-yellow-500/20',
          description: 'The spirit speaks in riddles',
        };
      case 'dormant':
        return {
          icon: '💤',
          label: 'Dormant',
          color: 'text-gray-500',
          bg: 'bg-gray-500/20',
          description: 'The spirit rests',
        };
    }
  };

  const display = getMoodDisplay();

  return (
    <div className="flex items-center gap-2 group relative">
      <div className={`${display.bg} ${display.color} px-3 py-1 rounded-full flex items-center gap-2 transition-all`}>
        <span className="text-lg">{display.icon}</span>
        <span className="text-sm font-semibold">{display.label}</span>
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block bg-gray-900 text-gray-300 text-xs rounded px-2 py-1 whitespace-nowrap border border-gray-700">
        {display.description}
      </div>
    </div>
  );
}
