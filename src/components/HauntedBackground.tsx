'use client';

import React, { useEffect, useState } from 'react';
import { useMood } from '../hooks/useMood';

export function HauntedBackground() {
  const { currentMood } = useMood();
  const [particles, setParticles] = useState<Array<{ id: number; x: number; y: number; delay: number }>>([]);

  useEffect(() => {
    // Generate floating particles
    const newParticles = Array.from({ length: 20 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
    }));
    setParticles(newParticles);
  }, []);

  const getMoodGradient = () => {
    switch (currentMood) {
      case 'angry':
        return 'from-red-950 via-black to-red-950';
      case 'playful':
        return 'from-purple-950 via-black to-purple-950';
      case 'melancholic':
        return 'from-blue-950 via-black to-blue-950';
      case 'cryptic':
        return 'from-yellow-950 via-black to-yellow-950';
      case 'dormant':
        return 'from-gray-950 via-black to-gray-950';
      default:
        return 'from-gray-950 via-black to-gray-950';
    }
  };

  const getMoodGlow = () => {
    switch (currentMood) {
      case 'angry':
        return 'shadow-red-500/20';
      case 'playful':
        return 'shadow-purple-500/20';
      case 'melancholic':
        return 'shadow-blue-500/20';
      case 'cryptic':
        return 'shadow-yellow-500/20';
      default:
        return 'shadow-gray-500/20';
    }
  };

  return (
    <div className="fixed inset-0 -z-10 overflow-hidden">
      {/* Animated gradient background */}
      <div className={`absolute inset-0 bg-gradient-to-br ${getMoodGradient()} animate-gradient-shift`} />
      
      {/* Fog overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/80 animate-pulse-slow" />
      
      {/* Floating particles */}
      {particles.map((particle) => (
        <div
          key={particle.id}
          className="absolute w-1 h-1 bg-gray-400/30 rounded-full animate-float"
          style={{
            left: `${particle.x}%`,
            top: `${particle.y}%`,
            animationDelay: `${particle.delay}s`,
            animationDuration: `${8 + Math.random() * 4}s`,
          }}
        />
      ))}
      
      {/* Vignette effect */}
      <div className="absolute inset-0 shadow-[inset_0_0_100px_rgba(0,0,0,0.8)]" />
      
      {/* Mood-based glow */}
      <div className={`absolute inset-0 ${getMoodGlow()} animate-pulse-slow`} />
    </div>
  );
}
