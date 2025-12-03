/**
 * Basic sentiment analysis for user input
 * Returns a score from -1 (negative) to 1 (positive)
 */

const aggressiveWords = [
  'hate', 'angry', 'mad', 'furious', 'rage', 'damn', 'hell',
  'stupid', 'idiot', 'dumb', 'terrible', 'awful', 'worst',
  'attack', 'fight', 'kill', 'destroy', 'die', 'death'
];

const questionWords = [
  'what', 'why', 'how', 'when', 'where', 'who', 'which',
  'can', 'could', 'would', 'should', 'will', 'do', 'does',
  'is', 'are', 'was', 'were', '?'
];

const positiveWords = [
  'love', 'like', 'happy', 'joy', 'wonderful', 'great', 'good',
  'amazing', 'beautiful', 'nice', 'kind', 'friend', 'help',
  'thank', 'please', 'appreciate', 'enjoy'
];

const negativeWords = [
  'sad', 'unhappy', 'depressed', 'lonely', 'hurt', 'pain',
  'suffer', 'cry', 'fear', 'afraid', 'scared', 'worry',
  'bad', 'wrong', 'fail', 'lost', 'broken'
];

/**
 * Analyze sentiment of user input
 */
export function analyzeSentiment(text: string): number {
  const lowerText = text.toLowerCase();
  const words = lowerText.split(/\s+/);

  let score = 0;
  let wordCount = 0;

  // Check for aggressive language (strong negative)
  const aggressiveCount = aggressiveWords.filter(word =>
    lowerText.includes(word)
  ).length;

  if (aggressiveCount > 0) {
    score -= aggressiveCount * 0.4;
    wordCount += aggressiveCount;
  }

  // Check for positive words
  const positiveCount = positiveWords.filter(word =>
    lowerText.includes(word)
  ).length;

  if (positiveCount > 0) {
    score += positiveCount * 0.3;
    wordCount += positiveCount;
  }

  // Check for negative words
  const negativeCount = negativeWords.filter(word =>
    lowerText.includes(word)
  ).length;

  if (negativeCount > 0) {
    score -= negativeCount * 0.3;
    wordCount += negativeCount;
  }

  // Normalize score
  if (wordCount > 0) {
    score = score / wordCount;
  }

  // Clamp between -1 and 1
  return Math.max(-1, Math.min(1, score));
}

/**
 * Check if input contains questions
 */
export function containsQuestion(text: string): boolean {
  const lowerText = text.toLowerCase();

  // Check for question mark
  if (text.includes('?')) {
    return true;
  }

  // Check for question words at start
  const words = lowerText.trim().split(/\s+/);
  const firstWord = words[0];

  return questionWords.includes(firstWord);
}

/**
 * Check if input is aggressive
 */
export function isAggressive(text: string): boolean {
  const lowerText = text.toLowerCase();

  const aggressiveCount = aggressiveWords.filter(word =>
    lowerText.includes(word)
  ).length;

  // Consider aggressive if contains 2+ aggressive words or all caps
  const isAllCaps = text === text.toUpperCase() && text.length > 5;

  return aggressiveCount >= 2 || isAllCaps;
}

/**
 * Get sentiment category
 */
export function getSentimentCategory(score: number): 'positive' | 'neutral' | 'negative' {
  if (score > 0.3) return 'positive';
  if (score < -0.3) return 'negative';
  return 'neutral';
}

/**
 * Calculate sentiment for conversation history
 */
export function calculateAverageSentiment(messages: string[]): number {
  if (messages.length === 0) return 0;

  const scores = messages.map(analyzeSentiment);
  const sum = scores.reduce((acc, score) => acc + score, 0);

  return sum / scores.length;
}
