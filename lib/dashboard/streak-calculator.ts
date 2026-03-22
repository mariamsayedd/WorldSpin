/**
 * Calculate active day streak from activity dates.
 * A streak is active only if there is activity today or yesterday.
 */
export function calculateStreak(activities: Date[]): number {
  if (activities.length === 0) {
    return 0;
  }

  const uniqueDays = normalizeUniqueDays(activities);
  const today = startOfDay(new Date()).getTime();
  const yesterday = today - DAY_MS;

  if (uniqueDays[0] !== today && uniqueDays[0] !== yesterday) {
    return 0;
  }

  return countConsecutiveDays(uniqueDays);
}

/**
 * Calculate longest historical streak from activity dates.
 */
export function calculateLongestStreak(activities: Date[]): number {
  if (activities.length === 0) {
    return 0;
  }

  const uniqueDays = normalizeUniqueDays(activities);
  return countConsecutiveDays(uniqueDays, true);
}

const DAY_MS = 24 * 60 * 60 * 1000;

function startOfDay(date: Date): Date {
  const normalized = new Date(date);
  normalized.setHours(0, 0, 0, 0);
  return normalized;
}

function normalizeUniqueDays(activities: Date[]): number[] {
  const dayTimestamps = activities.map((date) => startOfDay(date).getTime());
  return Array.from(new Set(dayTimestamps)).sort((a, b) => b - a);
}

function countConsecutiveDays(daysDescending: number[], allowRestart = false): number {
  if (daysDescending.length === 0) {
    return 0;
  }

  let currentStreak = 1;
  let bestStreak = 1;

  for (let i = 1; i < daysDescending.length; i++) {
    if (daysDescending[i - 1] - daysDescending[i] === DAY_MS) {
      currentStreak += 1;
      bestStreak = Math.max(bestStreak, currentStreak);
    } else {
      if (!allowRestart) {
        break;
      }
      currentStreak = 1;
    }
  }

  return allowRestart ? bestStreak : currentStreak;
}
