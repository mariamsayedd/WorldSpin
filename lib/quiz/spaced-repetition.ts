import type { CountryMemory, MasteryLevel } from '@/app/types/quiz';

const MIN_EASE_FACTOR = 1.3;
const DEFAULT_EASE_FACTOR = 2.5;
const MIN_QUALITY = 0;
const MAX_QUALITY = 5;

type ScheduleOptions = {
  today?: Date;
};

function clampQuality(quality: number): number {
  return Math.max(MIN_QUALITY, Math.min(MAX_QUALITY, Math.round(quality)));
}

function addDays(baseDate: Date, days: number): Date {
  const next = new Date(baseDate);
  next.setDate(next.getDate() + days);
  return next;
}

export function calculateMasteryLevel(memory: Pick<CountryMemory, 'repetitions' | 'interval'>): MasteryLevel {
  if (memory.repetitions === 0) {
    return 'new';
  }

  if (memory.repetitions < 3 || memory.interval < 6) {
    return 'learning';
  }

  if (memory.interval < 21) {
    return 'review';
  }

  return 'mastered';
}

export function scheduleNextReview(
  memory: CountryMemory,
  quality: number,
  options: ScheduleOptions = {}
): CountryMemory {
  const normalizedQuality = clampQuality(quality);
  const reviewDate = options.today ?? new Date();

  let repetitions = memory.repetitions;
  let interval = memory.interval;

  if (normalizedQuality < 3) {
    repetitions = 0;
    interval = 1;
  } else {
    if (repetitions === 0) {
      interval = 1;
    } else if (repetitions === 1) {
      interval = 6;
    } else {
      interval = Math.max(1, Math.round(interval * memory.easeFactor));
    }

    repetitions += 1;
  }

  const easeFactor = Math.max(
    MIN_EASE_FACTOR,
    memory.easeFactor + (0.1 - (5 - normalizedQuality) * (0.08 + (5 - normalizedQuality) * 0.02))
  );

  const updatedMemory: CountryMemory = {
    ...memory,
    repetitions,
    easeFactor,
    interval,
    lastReviewedAt: reviewDate,
    nextReviewAt: addDays(reviewDate, interval),
  };

  return {
    ...updatedMemory,
    masteryLevel: calculateMasteryLevel(updatedMemory),
  };
}

export function getDueCountries(memories: CountryMemory[], today: Date = new Date()): CountryMemory[] {
  return memories
    .filter((memory) => memory.nextReviewAt.getTime() <= today.getTime())
    .sort((left, right) => left.nextReviewAt.getTime() - right.nextReviewAt.getTime());
}

export function updateMemoryAfterAnswer(
  countryCode: string,
  memoriesByCountry: Map<string, CountryMemory>,
  quality: number,
  options: ScheduleOptions = {}
): Map<string, CountryMemory> {
  const reviewDate = options.today ?? new Date();
  const currentMemory = memoriesByCountry.get(countryCode) ?? {
    countryCode,
    repetitions: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    interval: 0,
    lastReviewedAt: reviewDate,
    nextReviewAt: reviewDate,
    masteryLevel: 'new' as const,
  };

  const updatedMemory = scheduleNextReview(currentMemory, quality, { today: reviewDate });
  const nextMemories = new Map(memoriesByCountry);
  nextMemories.set(countryCode, updatedMemory);

  return nextMemories;
}
