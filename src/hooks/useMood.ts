'use client';

import { useAppState } from '../context/AppStateContext';
import { MoodState } from '../lib/types';

export function useMood() {
  const { state, dispatch } = useAppState();

  const setMood = (mood: MoodState) => {
    dispatch({ type: 'UPDATE_MOOD', payload: mood });
  };

  return {
    currentMood: state.currentMood,
    setMood,
  };
}
