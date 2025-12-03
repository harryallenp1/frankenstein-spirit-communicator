import { TimeOfDay } from '../lib/types';

/**
 * Determine time of day period based on hour
 */
export function getTimeOfDay(date: Date): TimeOfDay {
  const hour = date.getHours();

  // Witching hours: 23:00 - 03:00
  if (hour >= 23 || hour < 3) {
    return 'witching';
  }

  // Dawn: 03:00 - 06:00
  if (hour >= 3 && hour < 6) {
    return 'dawn';
  }

  // Dusk: 18:00 - 21:00
  if (hour >= 18 && hour < 21) {
    return 'dusk';
  }

  // Day: 06:00 - 18:00
  return 'day';
}

/**
 * Format timestamp in gothic/atmospheric style
 */
export function formatGothicTimestamp(date: Date): string {
  const hour = date.getHours();
  const minute = date.getMinutes().toString().padStart(2, '0');
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;

  const timeOfDay = getTimeOfDay(date);

  // Add atmospheric descriptor
  let descriptor = '';
  switch (timeOfDay) {
    case 'witching':
      descriptor = ' ⚡ The Witching Hour';
      break;
    case 'dawn':
      descriptor = ' 🌅 The Breaking Dawn';
      break;
    case 'dusk':
      descriptor = ' 🌙 The Twilight';
      break;
    case 'day':
      descriptor = ' ☀️ The Daylight';
      break;
  }

  return `${hour12}:${minute} ${period}${descriptor}`;
}

/**
 * Format timestamp in a simpler gothic style
 */
export function formatSimpleGothicTime(date: Date): string {
  const hour = date.getHours();
  const minute = date.getMinutes().toString().padStart(2, '0');
  const period = hour >= 12 ? 'PM' : 'AM';
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minute} ${period}`;
}

/**
 * Check if current time is witching hour
 */
export function isWitchingHour(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 23 || hour < 3;
}

/**
 * Check if current time is dawn
 */
export function isDawn(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 3 && hour < 6;
}

/**
 * Check if current time is midday
 */
export function isMidday(date: Date = new Date()): boolean {
  const hour = date.getHours();
  return hour >= 11 && hour < 15;
}

/**
 * Get relative time description (e.g., "moments ago", "hours past")
 */
export function getRelativeTimeGothic(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMinutes = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMinutes < 1) {
    return 'moments ago';
  } else if (diffMinutes < 60) {
    return `${diffMinutes} minutes past`;
  } else if (diffHours < 24) {
    return `${diffHours} hours past`;
  } else if (diffDays === 1) {
    return 'yesterday';
  } else {
    return `${diffDays} days past`;
  }
}
