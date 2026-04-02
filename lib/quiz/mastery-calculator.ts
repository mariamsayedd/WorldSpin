import type { MasteryLevel, MasteryUpdate, QuizResult } from '@/app/types/quiz';

export class MasteryCalculator {
  calculateMasteryLevel(accuracyPercentage: number): MasteryLevel {
    if (accuracyPercentage === 0) {
      return 'new';
    }

    if (accuracyPercentage >= 90) {
      return 'mastered';
    }

    if (accuracyPercentage >= 70) {
      return 'review';
    }

    return 'learning';
  }

  calculateCountryAccuracy(countryCode: string, allResults: QuizResult[]): number {
    const countryResults = allResults.filter((result) => result.countryCode === countryCode);

    if (countryResults.length === 0) {
      return 0;
    }

    const correctCount = countryResults.filter((result) => result.correct).length;
    return Math.round((correctCount / countryResults.length) * 100);
  }

  calculateMasteryUpdates(
    currentResults: QuizResult[],
    previousResults: QuizResult[],
    countries: Map<string, string>
  ): MasteryUpdate[] {
    const updates: MasteryUpdate[] = [];
    const processedCodes = new Set<string>();

    for (const result of currentResults) {
      if (processedCodes.has(result.countryCode)) {
        continue;
      }

      processedCodes.add(result.countryCode);

      const previousAccuracy = this.calculateCountryAccuracy(result.countryCode, previousResults);
      const newAccuracy = this.calculateCountryAccuracy(result.countryCode, [...previousResults, ...currentResults]);

      const previousLevel = this.calculateMasteryLevel(previousAccuracy);
      const newLevel = this.calculateMasteryLevel(newAccuracy);

      updates.push({
        countryCode: result.countryCode,
        countryName: countries.get(result.countryCode) ?? result.countryCode,
        previousLevel,
        newLevel,
        changed: previousLevel !== newLevel,
        previousAccuracy,
        newAccuracy,
      });
    }

    return updates;
  }

  getStarCount(level: MasteryLevel): number {
    const stars: Record<MasteryLevel, number> = {
      new: 1,
      learning: 3,
      review: 4,
      mastered: 5,
    };

    return stars[level];
  }

  getMasteryColor(level: MasteryLevel): string {
    const colors: Record<MasteryLevel, string> = {
      new: 'text-gray-400',
      learning: 'text-yellow-400',
      review: 'text-sky-400',
      mastered: 'text-green-400',
    };

    return colors[level];
  }
}

export function calculateMasteryLevel(accuracy: number): MasteryLevel {
  const calculator = new MasteryCalculator();
  return calculator.calculateMasteryLevel(accuracy);
}

export function calculateMasteryUpdates(
  currentResults: QuizResult[],
  previousResults: QuizResult[],
  countries: Map<string, string>
): MasteryUpdate[] {
  const calculator = new MasteryCalculator();
  return calculator.calculateMasteryUpdates(currentResults, previousResults, countries);
}
