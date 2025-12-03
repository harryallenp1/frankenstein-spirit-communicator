// Core type definitions for Frankenstein AI Spirit Communicator

export type MoodState = 'angry' | 'playful' | 'melancholic' | 'cryptic' | 'dormant';

export type CommandType = 'summon' | 'banish' | 'ask' | 'normal';

export type TimeOfDay = 'witching' | 'day' | 'dawn' | 'dusk';

export interface Message {
  id: string;
  role: 'user' | 'ghost';
  content: string;
  timestamp: Date;
  mood?: MoodState;
  metadata?: {
    command?: ParsedCommand;
    responseTime?: number;
    glitchIntensity?: number;
  };
}

export interface ParsedCommand {
  type: CommandType;
  args: string[];
  originalInput: string;
}

export interface MoodContext {
  currentTime: Date;
  userSentiment: number; // -1 (negative) to 1 (positive)
  messageHistory: Message[];
  consecutiveMoodCount: number;
}

export interface MoodProbabilities {
  angry: number;
  playful: number;
  melancholic: number;
  cryptic: number;
  dormant: number;
}

export interface ResponseContext {
  mood: MoodState;
  command: ParsedCommand;
  history: Message[];
  timeOfDay: TimeOfDay;
}

export interface SteeringConfig {
  personality: string;
  forbiddenTopics: string[];
  speechPatterns: string[];
  responseStyle: string;
}

export interface GlitchEffect {
  flicker: boolean;
  colorShift: number; // 0-100
  staticNoise: number; // 0-100
  textDistortion: number; // 0-100
}

export interface MoodTransition {
  from: MoodState;
  to: MoodState;
  timestamp: Date;
  trigger: 'time' | 'sentiment' | 'command' | 'forced';
}

export interface SpiritSession {
  id: string;
  startTime: Date;
  lastActivity: Date;
  messages: Message[];
  currentMood: MoodState;
  moodHistory: MoodTransition[];
  userProfile: {
    sentimentAverage: number;
    messageCount: number;
    commandsUsed: string[];
  };
}

export interface AppState {
  session: SpiritSession | null;
  currentMood: MoodState;
  isGhostTyping: boolean;
  glitchIntensity: number;
  error: string | null;
}

export type AppAction =
  | { type: 'SEND_MESSAGE'; payload: string }
  | { type: 'RECEIVE_RESPONSE'; payload: { content: string; mood: MoodState } }
  | { type: 'UPDATE_MOOD'; payload: MoodState }
  | { type: 'SET_TYPING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string }
  | { type: 'RESTORE_SESSION'; payload: SpiritSession }
  | { type: 'CLEAR_SESSION' };
