import { MoodState } from '../lib/types';

export class ScaryAudio {
  private audioContext: AudioContext | null = null;
  private ambientSound: OscillatorNode | null = null;
  private ambientGain: GainNode | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      this.startAmbientSound();
    }
  }

  /**
   * Start creepy ambient background sound
   */
  private startAmbientSound() {
    if (!this.audioContext) return;

    // Create low rumbling sound
    this.ambientSound = this.audioContext.createOscillator();
    this.ambientGain = this.audioContext.createGain();

    this.ambientSound.type = 'sine';
    this.ambientSound.frequency.setValueAtTime(40, this.audioContext.currentTime); // Very low frequency
    this.ambientGain.gain.setValueAtTime(0.08, this.audioContext.currentTime); // Louder

    this.ambientSound.connect(this.ambientGain);
    this.ambientGain.connect(this.audioContext.destination);
    this.ambientSound.start();

    // Add slow frequency modulation for eerie effect
    const lfo = this.audioContext.createOscillator();
    const lfoGain = this.audioContext.createGain();
    lfo.frequency.setValueAtTime(0.1, this.audioContext.currentTime);
    lfoGain.gain.setValueAtTime(10, this.audioContext.currentTime);
    lfo.connect(lfoGain);
    lfoGain.connect(this.ambientSound.frequency);
    lfo.start();
  }

  /**
   * Play continuous scary noise while ghost is typing
   */
  playTypingNoise(): { stop: () => void } {
    if (!this.audioContext) return { stop: () => {} };

    const now = this.audioContext.currentTime;
    
    // Create multiple layers of scary sounds
    const oscillators: OscillatorNode[] = [];
    const gains: GainNode[] = [];

    // Layer 1: Deep rumble
    const rumble = this.audioContext.createOscillator();
    const rumbleGain = this.audioContext.createGain();
    rumble.type = 'sine';
    rumble.frequency.setValueAtTime(30, now);
    rumble.frequency.linearRampToValueAtTime(35, now + 2);
    rumbleGain.gain.setValueAtTime(0.15, now);
    rumble.connect(rumbleGain);
    rumbleGain.connect(this.audioContext.destination);
    oscillators.push(rumble);
    gains.push(rumbleGain);

    // Layer 2: Eerie high-pitched whine
    const whine = this.audioContext.createOscillator();
    const whineGain = this.audioContext.createGain();
    whine.type = 'sine';
    whine.frequency.setValueAtTime(1200, now);
    whine.frequency.linearRampToValueAtTime(1400, now + 1.5);
    whine.frequency.linearRampToValueAtTime(1100, now + 3);
    whineGain.gain.setValueAtTime(0.03, now);
    whine.connect(whineGain);
    whineGain.connect(this.audioContext.destination);
    oscillators.push(whine);
    gains.push(whineGain);

    // Layer 3: Static/white noise
    const bufferSize = this.audioContext.sampleRate * 0.5;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.05;
    }
    
    const noise = this.audioContext.createBufferSource();
    const noiseGain = this.audioContext.createGain();
    const noiseFilter = this.audioContext.createBiquadFilter();
    
    noise.buffer = buffer;
    noise.loop = true;
    noiseFilter.type = 'bandpass';
    noiseFilter.frequency.setValueAtTime(800, now);
    noiseGain.gain.setValueAtTime(0.08, now);
    
    noise.connect(noiseFilter);
    noiseFilter.connect(noiseGain);
    noiseGain.connect(this.audioContext.destination);

    // Layer 4: Random creepy tones
    const creepy = this.audioContext.createOscillator();
    const creepyGain = this.audioContext.createGain();
    creepy.type = 'triangle';
    creepy.frequency.setValueAtTime(666, now); // Spooky frequency
    creepy.frequency.linearRampToValueAtTime(600, now + 1);
    creepy.frequency.linearRampToValueAtTime(700, now + 2);
    creepyGain.gain.setValueAtTime(0.04, now);
    creepy.connect(creepyGain);
    creepyGain.connect(this.audioContext.destination);
    oscillators.push(creepy);
    gains.push(creepyGain);

    // Start all oscillators
    oscillators.forEach(osc => osc.start(now));
    noise.start(now);

    // Return stop function
    return {
      stop: () => {
        const stopTime = this.audioContext!.currentTime;
        // Fade out
        gains.forEach(gain => {
          gain.gain.exponentialRampToValueAtTime(0.001, stopTime + 0.5);
        });
        noiseGain.gain.exponentialRampToValueAtTime(0.001, stopTime + 0.5);
        
        // Stop after fade
        setTimeout(() => {
          oscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
          });
          try { noise.stop(); } catch (e) {}
        }, 600);
      }
    };
  }

  /**
   * Play a scary sound effect based on mood
   */
  playSoundEffect(mood: MoodState) {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;

    switch (mood) {
      case 'angry':
        this.playAngryScream(now);
        break;
      case 'playful':
        this.playEerieWhisper(now);
        break;
      case 'melancholic':
        this.playSorrowfulMoan(now);
        break;
      case 'cryptic':
        this.playMysteriousChime(now);
        break;
      case 'dormant':
        this.playFadingEcho(now);
        break;
    }
  }

  /**
   * Angry scream effect
   */
  private playAngryScream(startTime: number) {
    if (!this.audioContext) return;

    const duration = 1.5;
    
    // Create harsh, distorted sound
    const osc1 = this.audioContext.createOscillator();
    const osc2 = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const distortion = this.audioContext.createWaveShaper();

    // Distortion curve
    const curve = this.makeDistortionCurve(400);
    if (curve) {
      distortion.curve = curve as any;
    }

    osc1.type = 'sawtooth';
    osc2.type = 'square';
    
    // Dissonant frequencies
    osc1.frequency.setValueAtTime(200, startTime);
    osc1.frequency.exponentialRampToValueAtTime(100, startTime + duration);
    
    osc2.frequency.setValueAtTime(203, startTime); // Slightly detuned
    osc2.frequency.exponentialRampToValueAtTime(101, startTime + duration);

    gain.gain.setValueAtTime(0.3, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc1.connect(distortion);
    osc2.connect(distortion);
    distortion.connect(gain);
    gain.connect(this.audioContext.destination);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration);
    osc2.stop(startTime + duration);
  }

  /**
   * Eerie whisper effect
   */
  private playEerieWhisper(startTime: number) {
    if (!this.audioContext) return;

    const duration = 2;
    
    // Create whisper-like noise
    const bufferSize = this.audioContext.sampleRate * duration;
    const buffer = this.audioContext.createBuffer(1, bufferSize, this.audioContext.sampleRate);
    const data = buffer.getChannelData(0);

    // Generate pink noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.1;
    }

    const noise = this.audioContext.createBufferSource();
    const filter = this.audioContext.createBiquadFilter();
    const gain = this.audioContext.createGain();

    noise.buffer = buffer;
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2000, startTime);
    filter.Q.setValueAtTime(10, startTime);

    gain.gain.setValueAtTime(0.15, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);

    noise.start(startTime);
  }

  /**
   * Sorrowful moan effect
   */
  private playSorrowfulMoan(startTime: number) {
    if (!this.audioContext) return;

    const duration = 3;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const filter = this.audioContext.createBiquadFilter();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, startTime);
    osc.frequency.linearRampToValueAtTime(120, startTime + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(400, startTime);

    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.2, startTime + 0.5);
    gain.gain.linearRampToValueAtTime(0.15, startTime + 2);
    gain.gain.linearRampToValueAtTime(0.01, startTime + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /**
   * Mysterious chime effect
   */
  private playMysteriousChime(startTime: number) {
    if (!this.audioContext) return;

    const duration = 2.5;
    
    // Create bell-like sound with harmonics
    const frequencies = [400, 800, 1200, 1600];
    
    frequencies.forEach((freq, index) => {
      const osc = this.audioContext!.createOscillator();
      const gain = this.audioContext!.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, startTime);

      const volume = 0.1 / (index + 1); // Decreasing volume for harmonics
      gain.gain.setValueAtTime(volume, startTime);
      gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

      osc.connect(gain);
      gain.connect(this.audioContext!.destination);

      osc.start(startTime);
      osc.stop(startTime + duration);
    });
  }

  /**
   * Fading echo effect
   */
  private playFadingEcho(startTime: number) {
    if (!this.audioContext) return;

    const duration = 2;
    
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();
    const delay = this.audioContext.createDelay();
    const feedback = this.audioContext.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(300, startTime);
    osc.frequency.exponentialRampToValueAtTime(100, startTime + duration);

    delay.delayTime.setValueAtTime(0.3, startTime);
    feedback.gain.setValueAtTime(0.5, startTime);

    gain.gain.setValueAtTime(0.1, startTime);
    gain.gain.exponentialRampToValueAtTime(0.01, startTime + duration);

    osc.connect(gain);
    gain.connect(delay);
    delay.connect(feedback);
    feedback.connect(delay);
    delay.connect(this.audioContext.destination);

    osc.start(startTime);
    osc.stop(startTime + duration);
  }

  /**
   * Create distortion curve for harsh sounds
   */
  private makeDistortionCurve(amount: number): Float32Array | null {
    const samples = 44100;
    const curve = new Float32Array(samples);
    const deg = Math.PI / 180;

    for (let i = 0; i < samples; i++) {
      const x = (i * 2) / samples - 1;
      curve[i] = ((3 + amount) * x * 20 * deg) / (Math.PI + amount * Math.abs(x));
    }

    return curve;
  }

  /**
   * Play typing sound effect
   */
  playTypingSound() {
    if (!this.audioContext) return;

    const now = this.audioContext.currentTime;
    const osc = this.audioContext.createOscillator();
    const gain = this.audioContext.createGain();

    osc.type = 'square';
    osc.frequency.setValueAtTime(800, now);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    osc.connect(gain);
    gain.connect(this.audioContext.destination);

    osc.start(now);
    osc.stop(now + 0.05);
  }

  /**
   * Adjust ambient sound based on mood
   */
  setAmbientMood(mood: MoodState) {
    if (!this.audioContext || !this.ambientSound || !this.ambientGain) return;

    const now = this.audioContext.currentTime;

    switch (mood) {
      case 'angry':
        this.ambientSound.frequency.exponentialRampToValueAtTime(60, now + 1);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.15, now + 1);
        break;
      case 'playful':
        this.ambientSound.frequency.exponentialRampToValueAtTime(50, now + 1);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.08, now + 1);
        break;
      case 'melancholic':
        this.ambientSound.frequency.exponentialRampToValueAtTime(35, now + 1);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.06, now + 1);
        break;
      case 'cryptic':
        this.ambientSound.frequency.exponentialRampToValueAtTime(45, now + 1);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.1, now + 1);
        break;
      case 'dormant':
        this.ambientSound.frequency.exponentialRampToValueAtTime(30, now + 2);
        this.ambientGain.gain.exponentialRampToValueAtTime(0.02, now + 2);
        break;
    }
  }

  /**
   * Stop all sounds
   */
  stop() {
    if (this.ambientSound) {
      this.ambientSound.stop();
      this.ambientSound = null;
    }
  }
}

// Singleton instance
export const scaryAudio = new ScaryAudio();
