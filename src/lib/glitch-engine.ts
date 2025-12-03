import { MoodState, GlitchEffect } from './types';

export class GlitchEngine {
  /**
   * Get glitch effect intensity based on mood state
   * Returns a value between 0-100
   * Ordering: angry > playful > cryptic > melancholic > dormant (0)
   */
  getEffectIntensity(mood: MoodState): number {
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
        return 0;
    }
  }

  /**
   * Get detailed glitch effect parameters for a given mood
   */
  getGlitchEffect(mood: MoodState): GlitchEffect {
    const intensity = this.getEffectIntensity(mood);

    switch (mood) {
      case 'angry':
        return {
          flicker: true,
          colorShift: 80, // Heavy red shift
          staticNoise: 70,
          textDistortion: 60,
        };
      case 'playful':
        return {
          flicker: true,
          colorShift: 50, // Purple/green shift
          staticNoise: 30,
          textDistortion: 25,
        };
      case 'cryptic':
        return {
          flicker: false, // Pulsing instead
          colorShift: 40, // Yellow shift
          staticNoise: 35,
          textDistortion: 30,
        };
      case 'melancholic':
        return {
          flicker: true,
          colorShift: 20, // Blue shift
          staticNoise: 15,
          textDistortion: 10,
        };
      case 'dormant':
        return {
          flicker: false,
          colorShift: 0,
          staticNoise: 0,
          textDistortion: 0,
        };
      default:
        return {
          flicker: false,
          colorShift: 0,
          staticNoise: 0,
          textDistortion: 0,
        };
    }
  }

  /**
   * Calculate contrast ratio between two colors
   * Returns ratio (e.g., 4.5 for WCAG AA compliance)
   */
  calculateContrastRatio(
    foreground: { r: number; g: number; b: number },
    background: { r: number; g: number; b: number }
  ): number {
    const luminance = (color: { r: number; g: number; b: number }) => {
      const [r, g, b] = [color.r, color.g, color.b].map((val) => {
        const sRGB = val / 255;
        return sRGB <= 0.03928
          ? sRGB / 12.92
          : Math.pow((sRGB + 0.055) / 1.055, 2.4);
      });
      return 0.2126 * r + 0.7152 * g + 0.0722 * b;
    };

    const l1 = luminance(foreground);
    const l2 = luminance(background);

    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);

    return (lighter + 0.05) / (darker + 0.05);
  }

  /**
   * Validate that glitch effect maintains WCAG AA contrast ratio (4.5:1)
   */
  validateContrast(effect: GlitchEffect): boolean {
    // Simulate text color with glitch effects applied
    // Base: white text (#FFFFFF) on dark background (#0A0A0A)
    const baseText = { r: 255, g: 255, b: 255 };
    const baseBg = { r: 10, g: 10, b: 10 };

    // Apply color shift to simulate glitch effect
    const shiftAmount = effect.colorShift / 100;
    const adjustedText = {
      r: Math.max(0, baseText.r - shiftAmount * 50),
      g: Math.max(0, baseText.g - shiftAmount * 50),
      b: Math.max(0, baseText.b - shiftAmount * 50),
    };

    const ratio = this.calculateContrastRatio(adjustedText, baseBg);

    // WCAG AA standard: 4.5:1 for normal text
    return ratio >= 4.5;
  }

  /**
   * Get CSS class names for glitch effects
   */
  getGlitchClasses(mood: MoodState): string[] {
    const classes: string[] = ['ghost-message'];

    switch (mood) {
      case 'angry':
        classes.push('glitch-angry', 'glitch-flicker-fast');
        break;
      case 'playful':
        classes.push('glitch-playful', 'glitch-flicker-medium');
        break;
      case 'cryptic':
        classes.push('glitch-cryptic', 'glitch-pulse');
        break;
      case 'melancholic':
        classes.push('glitch-melancholic', 'glitch-flicker-slow');
        break;
      case 'dormant':
        classes.push('glitch-dormant');
        break;
    }

    return classes;
  }

  /**
   * Trigger initialization effect sequence
   */
  triggerInitSequence(): { duration: number; effects: string[] } {
    return {
      duration: 2000, // 2 seconds
      effects: ['fade-in', 'static-burst', 'flicker-sequence'],
    };
  }
}
