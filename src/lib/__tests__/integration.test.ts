import { describe, it, expect } from 'vitest';
import { CommandParser } from '../command-parser';
import { MoodEngine } from '../mood-engine';
import { GlitchEngine } from '../glitch-engine';
import { GhostMemory } from '../ghost-memory';
import { GhostEntity } from '../ghost-entity';

describe('Core Integration Tests', () => {
  it('should parse commands correctly', () => {
    const parser = new CommandParser();
    
    const summon = parser.parse('/summon');
    expect(summon.type).toBe('summon');
    
    const banish = parser.parse('/banish');
    expect(banish.type).toBe('banish');
    
    const ask = parser.parse('/ask what is death?');
    expect(ask.type).toBe('ask');
    expect(ask.args).toEqual(['what', 'is', 'death?']);
    
    const normal = parser.parse('hello ghost');
    expect(normal.type).toBe('normal');
  });

  it('should evaluate mood correctly', () => {
    const engine = new MoodEngine();
    
    const mood = engine.evaluateMood({
      currentTime: new Date(),
      userSentiment: 0,
      messageHistory: [],
      consecutiveMoodCount: 0,
    });
    
    expect(['angry', 'playful', 'melancholic', 'cryptic', 'dormant']).toContain(mood);
  });

  it('should calculate glitch intensity correctly', () => {
    const engine = new GlitchEngine();
    
    expect(engine.getEffectIntensity('angry')).toBeGreaterThan(engine.getEffectIntensity('playful'));
    expect(engine.getEffectIntensity('playful')).toBeGreaterThan(engine.getEffectIntensity('cryptic'));
    expect(engine.getEffectIntensity('cryptic')).toBeGreaterThan(engine.getEffectIntensity('melancholic'));
    expect(engine.getEffectIntensity('melancholic')).toBeGreaterThan(engine.getEffectIntensity('dormant'));
    expect(engine.getEffectIntensity('dormant')).toBe(0);
  });

  it('should store and retrieve messages', () => {
    const memory = new GhostMemory();
    
    const message = {
      id: '1',
      role: 'user' as const,
      content: 'Hello ghost',
      timestamp: new Date(),
    };
    
    memory.addMessage(message);
    
    const history = memory.getHistory();
    expect(history).toHaveLength(1);
    expect(history[0].content).toBe('Hello ghost');
  });

  it('should generate responses', async () => {
    const entity = new GhostEntity();
    
    const response = await entity.generateResponse('Hello', {
      mood: 'cryptic',
      command: { type: 'normal', args: [], originalInput: 'Hello' },
      history: [],
      timeOfDay: 'witching',
    });
    
    expect(response).toBeTruthy();
    expect(typeof response).toBe('string');
  });
});
