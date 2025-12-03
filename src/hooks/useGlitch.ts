'use client';

import { useAppState } from '../context/AppStateContext';
import { GlitchEngine } from '../lib/glitch-engine';
import { useMemo } from 'react';

export function useGlitch() {
  const { state } = useAppState();
  const glitchEngine = useMemo(() => new GlitchEngine(), []);

  const glitchEffect = useMemo(() => {
    return glitchEngine.getGlitchEffect(state.currentMood);
  }, [state.currentMood, glitchEngine]);

  const glitchClasses = useMemo(() => {
    return glitchEngine.getGlitchClasses(state.currentMood);
  }, [state.currentMood, glitchEngine]);

  return {
    intensity: state.glitchIntensity,
    effect: glitchEffect,
    classes: glitchClasses,
    mood: state.currentMood,
  };
}
