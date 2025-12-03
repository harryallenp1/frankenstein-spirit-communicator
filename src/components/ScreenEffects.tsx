'use client';

import React, { useEffect, useState } from 'react';
import { MoodState } from '../lib/types';
import { useMood } from '../hooks/useMood';
import { getTimeOfDay } from '../utils/time-utils';

export function ScreenEffects() {
  const { currentMood } = useMood();
  const [isFlickering, setIsFlickering] = useState(false);
  const [isDaylight, setIsDaylight] = useState(false);

  useEffect(() => {
    // Check if it's daylight
    const timeOfDay = getTimeOfDay(new Date());
    setIsDaylight(timeOfDay === 'day');

    // Trigger flicker effect during daylight or when mood changes
    if (timeOfDay === 'day' || currentMood === 'angry') {
      setIsFlickering(true);
      const timeout = setTimeout(() => setIsFlickering(false), 3000);
      return () => clearTimeout(timeout);
    }
  }, [currentMood]);

  // Intense flicker during daylight
  if (isDaylight && isFlickering) {
    return (
      <>
        {/* Full screen flicker overlay */}
        <div className="fixed inset-0 z-50 pointer-events-none animate-intense-flicker bg-white/10" />
        
        {/* Static noise overlay */}
        <div 
          className="fixed inset-0 z-50 pointer-events-none opacity-30 animate-static"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' /%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)' /%3E%3C/svg%3E")`,
            backgroundRepeat: 'repeat',
          }}
        />

        {/* Warning text */}
        <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-50 pointer-events-none">
          <p className="text-red-500 text-4xl font-bold animate-pulse-fast text-center drop-shadow-[0_0_20px_rgba(239,68,68,0.8)]">
            THE LIGHT... IT BURNS...
          </p>
        </div>
      </>
    );
  }

  // Angry mood screen shake
  if (currentMood === 'angry' && isFlickering) {
    return (
      <>
        <div className="fixed inset-0 z-50 pointer-events-none animate-screen-shake" />
        <div className="fixed inset-0 z-50 pointer-events-none bg-red-900/20 animate-pulse-fast" />
      </>
    );
  }

  // Dormant mood fade effect
  if (currentMood === 'dormant') {
    return (
      <div className="fixed inset-0 z-40 pointer-events-none bg-black/60 animate-fade-in-slow" />
    );
  }

  return null;
}
