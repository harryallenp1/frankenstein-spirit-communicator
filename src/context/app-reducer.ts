import { AppState, AppAction, SpiritSession } from '../lib/types';

export const initialState: AppState = {
  session: null,
  currentMood: 'cryptic',
  isGhostTyping: false,
  glitchIntensity: 45,
  error: null,
};

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'SEND_MESSAGE':
      return {
        ...state,
        isGhostTyping: true,
        error: null,
      };

    case 'RECEIVE_RESPONSE':
      return {
        ...state,
        currentMood: action.payload.mood,
        isGhostTyping: false,
        glitchIntensity: getGlitchIntensity(action.payload.mood),
      };

    case 'UPDATE_MOOD':
      return {
        ...state,
        currentMood: action.payload,
        glitchIntensity: getGlitchIntensity(action.payload),
      };

    case 'SET_TYPING':
      return {
        ...state,
        isGhostTyping: action.payload,
      };

    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        isGhostTyping: false,
      };

    case 'RESTORE_SESSION':
      return {
        ...state,
        session: action.payload,
        currentMood: action.payload.currentMood,
        glitchIntensity: getGlitchIntensity(action.payload.currentMood),
      };

    case 'CLEAR_SESSION':
      return {
        ...initialState,
      };

    default:
      return state;
  }
}

function getGlitchIntensity(mood: string): number {
  switch (mood) {
    case 'angry':
      return 85;
    case 'playful':
      return 60;
    case 'cryptic':
      return 45;
    case 'melancholic':
      return 25;
    case 'dormant':
      return 0;
    default:
      return 45;
  }
}
