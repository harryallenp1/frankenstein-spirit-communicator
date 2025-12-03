import { MoodState } from '../lib/types';

export class GhostVoice {
  private synth: SpeechSynthesis | null = null;
  private voices: SpeechSynthesisVoice[] = [];

  constructor() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      this.synth = window.speechSynthesis;
      this.loadVoices();
      
      // Voices load asynchronously
      if (this.synth.onvoiceschanged !== undefined) {
        this.synth.onvoiceschanged = () => this.loadVoices();
      }
    }
  }

  private loadVoices() {
    if (this.synth) {
      this.voices = this.synth.getVoices();
    }
  }

  /**
   * Get the best voice for the ghost based on mood
   */
  private getVoiceForMood(mood: MoodState): SpeechSynthesisVoice | null {
    if (this.voices.length === 0) return null;

    // Prefer deeper, more dramatic voices
    const preferredNames = [
      'Daniel', 'Alex', 'Fred', 'Eddy', 'Flo', 'Grandma', 'Grandpa',
      'Whisper', 'Zarvox', 'Cellos', 'Organ', 'Bells'
    ];

    // Try to find a preferred voice
    for (const name of preferredNames) {
      const voice = this.voices.find(v => v.name.includes(name));
      if (voice) return voice;
    }

    // Fallback to first available voice
    return this.voices[0];
  }

  /**
   * Get voice parameters based on mood - EXTRA SCARY
   */
  private getVoiceParams(mood: MoodState): { pitch: number; rate: number; volume: number } {
    switch (mood) {
      case 'angry':
        return { pitch: 0.3, rate: 1.3, volume: 1.0 }; // VERY deep, fast, LOUD
      case 'playful':
        return { pitch: 1.5, rate: 1.2, volume: 0.95 }; // High pitched, creepy
      case 'melancholic':
        return { pitch: 0.5, rate: 0.7, volume: 0.75 }; // Deep, very slow, haunting
      case 'cryptic':
        return { pitch: 0.4, rate: 0.8, volume: 0.85 }; // Very deep, slow, ominous
      case 'dormant':
        return { pitch: 0.2, rate: 0.6, volume: 0.4 }; // Extremely deep, barely audible
      default:
        return { pitch: 0.5, rate: 0.9, volume: 0.8 };
    }
  }

  /**
   * Speak the ghost's message with mood-appropriate voice
   */
  speak(text: string, mood: MoodState): void {
    if (!this.synth) {
      console.warn('Speech synthesis not available');
      return;
    }

    // Cancel any ongoing speech
    this.synth.cancel();

    // Process text and extract sound effects
    const { cleanText, soundEffects } = this.extractSoundEffects(text);

    // Play the speech with sound effects interspersed
    this.speakWithEffects(cleanText, soundEffects, mood);
  }

  /**
   * Extract sound effect markers from text
   */
  private extractSoundEffects(text: string): { cleanText: string; soundEffects: Array<{ position: number; type: string }> } {
    const soundEffects: Array<{ position: number; type: string }> = [];
    let cleanText = text;
    let offset = 0;

    // Match patterns like *sighs*, *laughs*, *whispers*, etc.
    const effectPattern = /\*([^*]+)\*/g;
    let match;

    while ((match = effectPattern.exec(text)) !== null) {
      const effectText = match[1].toLowerCase();
      const position = match.index - offset;
      
      // Identify the type of sound effect
      if (effectText.includes('sigh') || effectText.includes('sighs')) {
        soundEffects.push({ position, type: 'sigh' });
      } else if (effectText.includes('laugh') || effectText.includes('laughter') || effectText.includes('giggles') || effectText.includes('chuckle')) {
        soundEffects.push({ position, type: 'laugh' });
      } else if (effectText.includes('whisper') || effectText.includes('whispers')) {
        soundEffects.push({ position, type: 'whisper' });
      } else if (effectText.includes('scream') || effectText.includes('screams')) {
        soundEffects.push({ position, type: 'scream' });
      } else if (effectText.includes('moan') || effectText.includes('moans')) {
        soundEffects.push({ position, type: 'moan' });
      } else if (effectText.includes('gasp') || effectText.includes('gasps')) {
        soundEffects.push({ position, type: 'gasp' });
      } else if (effectText.includes('growl') || effectText.includes('growls')) {
        soundEffects.push({ position, type: 'growl' });
      }
      
      offset += match[0].length;
    }

    // Remove all asterisk markers
    cleanText = text.replace(/\*/g, '').replace(/\.\.\./g, '... ').replace(/\n/g, ' ');

    return { cleanText, soundEffects };
  }

  /**
   * Speak text with sound effects
   */
  private speakWithEffects(text: string, soundEffects: Array<{ position: number; type: string }>, mood: MoodState): void {
    if (!this.synth) return;

    const voice = this.getVoiceForMood(mood);
    const params = this.getVoiceParams(mood);

    // If no sound effects, just speak normally
    if (soundEffects.length === 0) {
      const utterance = new SpeechSynthesisUtterance(text);
      if (voice) utterance.voice = voice;
      utterance.pitch = params.pitch;
      utterance.rate = params.rate;
      utterance.volume = params.volume;
      this.synth.speak(utterance);
      return;
    }

    // Split text by sound effect positions
    let lastPos = 0;
    const segments: Array<{ text?: string; effect?: string }> = [];

    soundEffects.forEach((effect, index) => {
      // Add text before this effect
      if (effect.position > lastPos) {
        segments.push({ text: text.substring(lastPos, effect.position) });
      }
      // Add the sound effect
      segments.push({ effect: effect.type });
      lastPos = effect.position;
    });

    // Add remaining text
    if (lastPos < text.length) {
      segments.push({ text: text.substring(lastPos) });
    }

    // Play segments in sequence
    this.playSegments(segments, voice, params, 0);
  }

  /**
   * Play text and sound effect segments in sequence
   */
  private playSegments(
    segments: Array<{ text?: string; effect?: string }>,
    voice: SpeechSynthesisVoice | null,
    params: { pitch: number; rate: number; volume: number },
    index: number
  ): void {
    if (index >= segments.length || !this.synth) return;

    const segment = segments[index];

    if (segment.text) {
      // Speak text
      const utterance = new SpeechSynthesisUtterance(segment.text);
      if (voice) utterance.voice = voice;
      utterance.pitch = params.pitch;
      utterance.rate = params.rate;
      utterance.volume = params.volume;

      utterance.onend = () => {
        this.playSegments(segments, voice, params, index + 1);
      };

      this.synth.speak(utterance);
    } else if (segment.effect) {
      // Play sound effect
      this.playSoundEffect(segment.effect);
      // Continue after effect duration
      setTimeout(() => {
        this.playSegments(segments, voice, params, index + 1);
      }, this.getEffectDuration(segment.effect));
    }
  }

  /**
   * Play a synthesized sound effect
   */
  private playSoundEffect(type: string): void {
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const now = audioContext.currentTime;

    switch (type) {
      case 'sigh':
        this.playSigh(audioContext, now);
        break;
      case 'laugh':
        this.playLaugh(audioContext, now);
        break;
      case 'whisper':
        this.playWhisper(audioContext, now);
        break;
      case 'scream':
        this.playScream(audioContext, now);
        break;
      case 'moan':
        this.playMoan(audioContext, now);
        break;
      case 'gasp':
        this.playGasp(audioContext, now);
        break;
      case 'growl':
        this.playGrowl(audioContext, now);
        break;
    }
  }

  private playSigh(ctx: AudioContext, startTime: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(200, startTime);
    osc.frequency.exponentialRampToValueAtTime(100, startTime + 1.5);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(500, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.15, startTime + 0.3);
    gain.gain.linearRampToValueAtTime(0, startTime + 1.5);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 1.5);
  }

  private playLaugh(ctx: AudioContext, startTime: number): void {
    // Create staccato laugh sounds
    for (let i = 0; i < 5; i++) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(300 + Math.random() * 200, startTime + i * 0.15);

      gain.gain.setValueAtTime(0.1, startTime + i * 0.15);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + i * 0.15 + 0.1);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(startTime + i * 0.15);
      osc.stop(startTime + i * 0.15 + 0.1);
    }
  }

  private playWhisper(ctx: AudioContext, startTime: number): void {
    // Create breathy whisper sound
    const bufferSize = ctx.sampleRate * 0.8;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.05;
    }

    const noise = ctx.createBufferSource();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(3000, startTime);
    filter.Q.setValueAtTime(5, startTime);

    gain.gain.setValueAtTime(0.08, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.8);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    noise.start(startTime);
  }

  private playScream(ctx: AudioContext, startTime: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(800, startTime);
    osc.frequency.linearRampToValueAtTime(1200, startTime + 0.5);

    gain.gain.setValueAtTime(0.2, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.5);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 0.5);
  }

  private playMoan(ctx: AudioContext, startTime: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, startTime);
    osc.frequency.linearRampToValueAtTime(120, startTime + 2);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, startTime);

    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.linearRampToValueAtTime(0.01, startTime + 2);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 2);
  }

  private playGasp(ctx: AudioContext, startTime: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, startTime);
    osc.frequency.exponentialRampToValueAtTime(200, startTime + 0.3);

    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 0.3);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 0.3);
  }

  private playGrowl(ctx: AudioContext, startTime: number): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(80, startTime);
    osc.frequency.linearRampToValueAtTime(60, startTime + 1);

    gain.gain.setValueAtTime(0.2, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + 1);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(startTime);
    osc.stop(startTime + 1);
  }

  private getEffectDuration(type: string): number {
    switch (type) {
      case 'sigh': return 1500;
      case 'laugh': return 800;
      case 'whisper': return 800;
      case 'scream': return 500;
      case 'moan': return 2000;
      case 'gasp': return 300;
      case 'growl': return 1000;
      default: return 500;
    }
  }

  /**
   * Stop any ongoing speech
   */
  stop(): void {
    if (this.synth) {
      this.synth.cancel();
    }
  }

  /**
   * Check if speech synthesis is available
   */
  isAvailable(): boolean {
    return this.synth !== null;
  }
}

// Singleton instance
export const ghostVoice = new GhostVoice();
