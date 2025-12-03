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
   * Get voice parameters based on mood
   */
  private getVoiceParams(mood: MoodState): { pitch: number; rate: number; volume: number } {
    switch (mood) {
      case 'angry':
        return { pitch: 0.5, rate: 1.2, volume: 1.0 }; // Deep, fast, loud
      case 'playful':
        return { pitch: 1.3, rate: 1.1, volume: 0.9 }; // Higher, slightly fast
      case 'melancholic':
        return { pitch: 0.7, rate: 0.8, volume: 0.7 }; // Low, slow, quiet
      case 'cryptic':
        return { pitch: 0.6, rate: 0.9, volume: 0.8 }; // Deep, slow, mysterious
      case 'dormant':
        return { pitch: 0.5, rate: 0.7, volume: 0.5 }; // Very deep, very slow, very quiet
      default:
        return { pitch: 0.8, rate: 1.0, volume: 0.8 };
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

    // Clean text for speech (remove asterisks and special formatting)
    const cleanText = text
      .replace(/\*/g, '') // Remove asterisks
      .replace(/\.\.\./g, '... ') // Add pause after ellipsis
      .replace(/\n/g, ' '); // Replace newlines with spaces

    const utterance = new SpeechSynthesisUtterance(cleanText);
    
    // Set voice
    const voice = this.getVoiceForMood(mood);
    if (voice) {
      utterance.voice = voice;
    }

    // Set parameters based on mood
    const params = this.getVoiceParams(mood);
    utterance.pitch = params.pitch;
    utterance.rate = params.rate;
    utterance.volume = params.volume;

    // Add some reverb effect by speaking twice with slight delay (if angry or cryptic)
    if (mood === 'angry' || mood === 'cryptic') {
      const echoUtterance = new SpeechSynthesisUtterance(cleanText);
      if (voice) echoUtterance.voice = voice;
      echoUtterance.pitch = params.pitch - 0.1;
      echoUtterance.rate = params.rate;
      echoUtterance.volume = params.volume * 0.3;
      
      setTimeout(() => {
        this.synth?.speak(echoUtterance);
      }, 100);
    }

    // Speak the main utterance
    this.synth.speak(utterance);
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
