import { MoodState, MoodContext, MoodProbabilities, Message } from './types';

export class MoodEngine {
  private currentMood: MoodState = 'cryptic';
  private consecutiveMoodCount = 0;

  /**
   * Get the current mood state
   */
  getCurrentMood(): MoodState {
    return this.currentMood;
  }

  /**
   * Evaluate and update mood based on context
   */
  evaluateMood(context: MoodContext): MoodState {
    const probabilities = this.getMoodProbabilities(
      context.currentTime,
      context.userSentiment,
      context.messageHistory
    );

    // Force mood transition after 10 consecutive same-mood responses
    if (context.consecutiveMoodCount >= 10) {
      const newMood = this.selectDifferentMood(this.currentMood, probabilities);
      this.currentMood = newMood;
      this.consecutiveMoodCount = 1;
      return newMood;
    }

    // Select mood based on probabilities
    const selectedMood = this.weightedRandomSelection(probabilities);

    if (selectedMood === this.currentMood) {
      this.consecutiveMoodCount++;
    } else {
      this.consecutiveMoodCount = 1;
    }

    this.currentMood = selectedMood;
    return selectedMood;
  }

  /**
   * Calculate mood probabilities based on time, sentiment, and history
   */
  getMoodProbabilities(
    time: Date,
    sentiment: number,
    history: Message[]
  ): MoodProbabilities {
    // Start with base probabilities
    const base: MoodProbabilities = {
      angry: 0.15,
      playful: 0.20,
      melancholic: 0.20,
      cryptic: 0.30,
      dormant: 0.15,
    };

    // Adjust based on time of day
    const hour = time.getHours();
    const timeAdjusted = this.adjustForTimeOfDay(base, hour);

    // Adjust based on user sentiment
    const sentimentAdjusted = this.adjustForSentiment(timeAdjusted, sentiment);

    // Normalize to ensure probabilities sum to 1
    return this.normalizeProbabilities(sentimentAdjusted);
  }

  private adjustForTimeOfDay(
    probs: MoodProbabilities,
    hour: number
  ): MoodProbabilities {
    const adjusted = { ...probs };

    // Witching hours (23:00 - 03:00): More active, less dormant
    if (hour >= 23 || hour < 3) {
      adjusted.angry *= 1.3;
      adjusted.playful *= 1.2;
      adjusted.cryptic *= 1.3;
      adjusted.dormant *= 0.3;
    }
    // Midday (11:00 - 15:00): Less active, more cryptic
    else if (hour >= 11 && hour < 15) {
      adjusted.angry *= 0.7;
      adjusted.playful *= 0.7;
      adjusted.cryptic *= 1.4;
      adjusted.dormant *= 1.2;
    }
    // Dawn (03:00 - 06:00): High dormancy
    else if (hour >= 3 && hour < 6) {
      adjusted.dormant *= 2.5;
      adjusted.angry *= 0.5;
      adjusted.playful *= 0.5;
      adjusted.melancholic *= 1.2;
    }

    return adjusted;
  }

  private adjustForSentiment(
    probs: MoodProbabilities,
    sentiment: number
  ): MoodProbabilities {
    const adjusted = { ...probs };

    // Negative sentiment (aggressive language): Increase angry
    if (sentiment < -0.3) {
      adjusted.angry *= 1.8;
      adjusted.playful *= 0.6;
    }

    // Positive/curious sentiment (questions): Increase cryptic and playful
    if (sentiment > 0.3) {
      adjusted.cryptic *= 1.4;
      adjusted.playful *= 1.4;
      adjusted.angry *= 0.7;
    }

    return adjusted;
  }

  private normalizeProbabilities(probs: MoodProbabilities): MoodProbabilities {
    const sum =
      probs.angry +
      probs.playful +
      probs.melancholic +
      probs.cryptic +
      probs.dormant;

    return {
      angry: probs.angry / sum,
      playful: probs.playful / sum,
      melancholic: probs.melancholic / sum,
      cryptic: probs.cryptic / sum,
      dormant: probs.dormant / sum,
    };
  }

  private weightedRandomSelection(probs: MoodProbabilities): MoodState {
    const random = Math.random();
    let cumulative = 0;

    const moods: MoodState[] = ['angry', 'playful', 'melancholic', 'cryptic', 'dormant'];

    for (const mood of moods) {
      cumulative += probs[mood];
      if (random <= cumulative) {
        return mood;
      }
    }

    // Fallback (should never reach here if probabilities sum to 1)
    return 'cryptic';
  }

  private selectDifferentMood(
    currentMood: MoodState,
    probs: MoodProbabilities
  ): MoodState {
    // Create adjusted probabilities excluding current mood
    const adjusted = { ...probs };
    adjusted[currentMood] = 0;

    // Normalize remaining probabilities
    const normalized = this.normalizeProbabilities(adjusted);

    return this.weightedRandomSelection(normalized);
  }

  /**
   * Set mood directly (for commands like /summon or /banish)
   */
  setMood(mood: MoodState): void {
    this.currentMood = mood;
    this.consecutiveMoodCount = 1;
  }

  /**
   * Reset consecutive mood count
   */
  resetConsecutiveCount(): void {
    this.consecutiveMoodCount = 0;
  }
}
