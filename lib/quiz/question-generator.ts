import type { CountryData } from '@/lib/data';
import type { CountryMemory, QuizMode, QuizQuestion, QuizQuestionType, QuizResult } from '@/app/types/quiz';

type QuizConfig = {
  totalQuestions: number;
  distribution: {
    flag: number;
    capital: number;
    region: number;
  };
};

type WrongOptionSettings = {
  preferSameRegion?: boolean;
};

type QuizGenerationOptions = {
  memoriesByCountry?: Map<string, CountryMemory>;
  historicalResults?: QuizResult[];
  today?: Date;
};

type CountrySource = 'due' | 'weak' | 'recently-wrong' | 'new' | 'fallback';

type SelectedCountry = {
  countryCode: string;
  source: CountrySource;
};

export const QUIZ_MODES = {
  quick: {
    questionCount: 5,
    estimatedTime: '~2 minutes',
    icon: '🎯',
    title: 'Quick Quiz',
    distribution: { flag: 2, capital: 2, region: 1 },
  },
  challenge: {
    questionCount: 10,
    estimatedTime: '~5 minutes',
    icon: '🏆',
    title: 'Challenge Mode',
    distribution: { flag: 4, capital: 4, region: 2 },
  },
} as const;

export class QuizQuestionGenerator {
  private readonly countries: CountryData[];

  constructor(countries: CountryData[]) {
    this.countries = countries;
  }

  generateQuiz(
    visitedCountries: string[],
    mode: QuizMode,
    options: QuizGenerationOptions = {}
  ): QuizQuestion[] {
    const config = this.getQuizConfig(mode);
    const visitedData = this.filterVisitedCountries(visitedCountries);

    if (visitedData.length < config.totalQuestions) {
      throw new Error(`Need at least ${config.totalQuestions} visited countries`);
    }

    const selectedCountries = this.buildSessionCountries(
      visitedData,
      config.totalQuestions,
      options.memoriesByCountry ?? new Map(),
      options.historicalResults ?? [],
      options.today ?? new Date()
    );

    return this.generateQuestionsForSession(visitedData, selectedCountries, options.historicalResults ?? []);
  }

  private generateQuestionsForSession(
    visitedData: CountryData[],
    selectedCountries: SelectedCountry[],
    historicalResults: QuizResult[]
  ): QuizQuestion[] {
    const usage: Record<QuizQuestionType, number> = {
      flag: 0,
      capital: 0,
      region: 0,
    };

    return selectedCountries.map((item, index) => {
      const country = visitedData.find((candidate) => candidate.code === item.countryCode);
      if (!country) {
        throw new Error(`Country not found for code ${item.countryCode}`);
      }

      const type = this.selectQuestionType(country.code, historicalResults, usage, selectedCountries.length);
      usage[type] += 1;

      return this.generateQuestion(country, type, visitedData, index);
    });
  }

  private buildSessionCountries(
    visitedData: CountryData[],
    totalQuestions: number,
    memoriesByCountry: Map<string, CountryMemory>,
    historicalResults: QuizResult[],
    today: Date
  ): SelectedCountry[] {
    const visitedByCode = new Map(visitedData.map((country) => [country.code, country]));
    const visitedCodes = visitedData.map((country) => country.code);
    const countryStats = this.buildCountryStats(historicalResults);

    const dueCountries = visitedCodes
      .filter((code) => {
        const memory = memoriesByCountry.get(code);
        return memory ? memory.nextReviewAt.getTime() <= today.getTime() : false;
      })
      .sort((leftCode, rightCode) => {
        const left = memoriesByCountry.get(leftCode);
        const right = memoriesByCountry.get(rightCode);

        if (!left || !right) {
          return leftCode.localeCompare(rightCode);
        }

        if (left.nextReviewAt.getTime() !== right.nextReviewAt.getTime()) {
          return left.nextReviewAt.getTime() - right.nextReviewAt.getTime();
        }

        if (left.easeFactor !== right.easeFactor) {
          return left.easeFactor - right.easeFactor;
        }

        return left.countryCode.localeCompare(right.countryCode);
      });

    const recentWrongCountries = this.getRecentlyWrongCountries(historicalResults).filter((code) => visitedByCode.has(code));

    const weakCountries = visitedCodes
      .filter((code) => {
        const stats = countryStats.get(code);
        return stats ? stats.total > 0 && stats.accuracy < 70 : false;
      })
      .sort((leftCode, rightCode) => {
        const left = countryStats.get(leftCode);
        const right = countryStats.get(rightCode);

        if (!left || !right) {
          return leftCode.localeCompare(rightCode);
        }

        if (left.accuracy !== right.accuracy) {
          return left.accuracy - right.accuracy;
        }

        if (left.lastAttemptAt !== right.lastAttemptAt) {
          return right.lastAttemptAt - left.lastAttemptAt;
        }

        return leftCode.localeCompare(rightCode);
      });

    const newCountries = visitedCodes
      .filter((code) => {
        const stats = countryStats.get(code);
        const memory = memoriesByCountry.get(code);
        return !stats && (!memory || memory.repetitions === 0);
      })
      .sort((left, right) => left.localeCompare(right));

    const dueTarget = Math.round(totalQuestions * 0.6);
    const weakTarget = Math.round(totalQuestions * 0.25);
    const newTarget = Math.max(1, totalQuestions - dueTarget - weakTarget);

    const selected: SelectedCountry[] = [];
    const selectedCodes = new Set<string>();

    const addFromPool = (pool: string[], count: number, source: CountrySource) => {
      for (const code of pool) {
        if (selected.length >= totalQuestions || count <= 0) {
          break;
        }

        if (selectedCodes.has(code)) {
          continue;
        }

        selected.push({ countryCode: code, source });
        selectedCodes.add(code);
        count -= 1;
      }
    };

    addFromPool(dueCountries, dueTarget, 'due');
    addFromPool(recentWrongCountries, weakTarget, 'recently-wrong');
    addFromPool(weakCountries, weakTarget, 'weak');
    addFromPool(newCountries, newTarget, 'new');

    if (selected.length < totalQuestions) {
      const fallback = visitedCodes
        .filter((code) => !selectedCodes.has(code))
        .sort((leftCode, rightCode) => {
          const leftStats = countryStats.get(leftCode);
          const rightStats = countryStats.get(rightCode);
          const leftMemory = memoriesByCountry.get(leftCode);
          const rightMemory = memoriesByCountry.get(rightCode);

          const leftDue = leftMemory ? leftMemory.nextReviewAt.getTime() : Number.MAX_SAFE_INTEGER;
          const rightDue = rightMemory ? rightMemory.nextReviewAt.getTime() : Number.MAX_SAFE_INTEGER;

          if (leftDue !== rightDue) {
            return leftDue - rightDue;
          }

          const leftAccuracy = leftStats?.accuracy ?? 100;
          const rightAccuracy = rightStats?.accuracy ?? 100;
          if (leftAccuracy !== rightAccuracy) {
            return leftAccuracy - rightAccuracy;
          }

          return leftCode.localeCompare(rightCode);
        });

      addFromPool(fallback, totalQuestions - selected.length, 'fallback');
    }

    return selected;
  }

  private selectQuestionType(
    countryCode: string,
    historicalResults: QuizResult[],
    usage: Record<QuizQuestionType, number>,
    totalQuestions: number
  ): QuizQuestionType {
    const typeOrder: QuizQuestionType[] = ['capital', 'flag', 'region'];
    const global = this.buildTypeStats(historicalResults);
    const country = this.buildTypeStats(historicalResults.filter((result) => result.countryCode === countryCode));
    const recentWrongByType = new Set(
      historicalResults
        .filter((result) => result.countryCode === countryCode && !result.correct)
        .sort((left, right) => right.timestamp.getTime() - left.timestamp.getTime())
        .slice(0, 3)
        .map((result) => result.questionType)
    );

    const maxPerType = Math.ceil(totalQuestions * 0.5);

    let bestType: QuizQuestionType = 'capital';
    let bestScore = Number.NEGATIVE_INFINITY;

    for (const type of typeOrder) {
      if (usage[type] >= maxPerType) {
        continue;
      }

      const globalWeakness = 1 - global[type].accuracy;
      const countryWeakness = 1 - country[type].accuracy;
      const recencyBoost = recentWrongByType.has(type) ? 0.35 : 0;
      const balancePenalty = usage[type] / Math.max(1, totalQuestions) * 0.3;

      const score = globalWeakness * 0.45 + countryWeakness * 0.45 + recencyBoost - balancePenalty;

      if (score > bestScore) {
        bestType = type;
        bestScore = score;
      }
    }

    return bestType;
  }

  private buildCountryStats(historicalResults: QuizResult[]): Map<string, {
    accuracy: number;
    total: number;
    lastAttemptAt: number;
  }> {
    const grouped = new Map<string, { correct: number; total: number; lastAttemptAt: number }>();

    for (const result of historicalResults) {
      const current = grouped.get(result.countryCode) ?? { correct: 0, total: 0, lastAttemptAt: 0 };
      current.total += 1;
      if (result.correct) {
        current.correct += 1;
      }
      current.lastAttemptAt = Math.max(current.lastAttemptAt, result.timestamp.getTime());
      grouped.set(result.countryCode, current);
    }

    const stats = new Map<string, { accuracy: number; total: number; lastAttemptAt: number }>();
    for (const [code, value] of grouped) {
      stats.set(code, {
        accuracy: value.total > 0 ? Math.round((value.correct / value.total) * 100) : 0,
        total: value.total,
        lastAttemptAt: value.lastAttemptAt,
      });
    }

    return stats;
  }

  private getRecentlyWrongCountries(historicalResults: QuizResult[]): string[] {
    const sortedIncorrect = [...historicalResults]
      .filter((result) => !result.correct)
      .sort((left, right) => right.timestamp.getTime() - left.timestamp.getTime());

    const seen = new Set<string>();
    const orderedCodes: string[] = [];

    for (const result of sortedIncorrect) {
      if (seen.has(result.countryCode)) {
        continue;
      }

      seen.add(result.countryCode);
      orderedCodes.push(result.countryCode);
    }

    return orderedCodes;
  }

  private buildTypeStats(results: QuizResult[]): Record<QuizQuestionType, { accuracy: number; total: number }> {
    const initial: Record<QuizQuestionType, { correct: number; total: number }> = {
      flag: { correct: 0, total: 0 },
      capital: { correct: 0, total: 0 },
      region: { correct: 0, total: 0 },
    };

    for (const result of results) {
      const bucket = initial[result.questionType];
      bucket.total += 1;
      if (result.correct) {
        bucket.correct += 1;
      }
    }

    return {
      flag: {
        total: initial.flag.total,
        accuracy: initial.flag.total > 0 ? initial.flag.correct / initial.flag.total : 0.5,
      },
      capital: {
        total: initial.capital.total,
        accuracy: initial.capital.total > 0 ? initial.capital.correct / initial.capital.total : 0.5,
      },
      region: {
        total: initial.region.total,
        accuracy: initial.region.total > 0 ? initial.region.correct / initial.region.total : 0.5,
      },
    };
  }

  private generateQuestion(
    country: CountryData,
    type: QuizQuestionType,
    allVisited: CountryData[],
    index: number
  ): QuizQuestion {
    const id = `${country.code}-${type}-${index + 1}`;

    switch (type) {
      case 'flag':
        return this.generateFlagQuestion(id, country, allVisited);
      case 'capital':
        return this.generateCapitalQuestion(id, country, allVisited);
      case 'region':
        return this.generateRegionQuestion(id, country);
      default:
        throw new Error(`Unknown question type: ${type}`);
    }
  }

  private generateFlagQuestion(
    id: string,
    country: CountryData,
    allVisited: CountryData[]
  ): QuizQuestion {
    const wrongOptions = this.generateWrongOptions(country, 'name', allVisited, 3);

    return {
      id,
      type: 'flag',
      countryCode: country.code,
      question: 'Which country does this flag belong to?',
      correctAnswer: country.name,
      options: this.orderOptionsDeterministically([country.name, ...wrongOptions], id),
      flagUrl: country.flag,
      metadata: {
        difficulty: 'medium',
        region: country.region,
      },
    };
  }

  private generateCapitalQuestion(
    id: string,
    country: CountryData,
    allVisited: CountryData[]
  ): QuizQuestion {
    const wrongOptions = this.generateWrongOptions(country, 'capital', allVisited, 3, {
      preferSameRegion: true,
    });

    return {
      id,
      type: 'capital',
      countryCode: country.code,
      question: `What is the capital of ${country.name}?`,
      correctAnswer: country.capital,
      options: this.orderOptionsDeterministically([country.capital, ...wrongOptions], id),
      metadata: {
        difficulty: 'medium',
        region: country.region,
      },
    };
  }

  private generateRegionQuestion(id: string, country: CountryData): QuizQuestion {
    const allRegions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
    const wrongRegions = allRegions.filter((region) => region !== country.region).slice(0, 3);

    return {
      id,
      type: 'region',
      countryCode: country.code,
      question: `Which continent is ${country.name} located in?`,
      correctAnswer: country.region,
      options: this.orderOptionsDeterministically([country.region, ...wrongRegions], id),
      metadata: {
        difficulty: 'easy',
        region: country.region,
      },
    };
  }

  private generateWrongOptions(
    correctCountry: CountryData,
    field: 'name' | 'capital',
    allVisited: CountryData[],
    count: number,
    options?: WrongOptionSettings
  ): string[] {
    const preferredCandidates = allVisited
      .filter((country) => country.code !== correctCountry.code)
      .sort((left, right) => {
        const leftRegionMatch = left.region === correctCountry.region ? 0 : 1;
        const rightRegionMatch = right.region === correctCountry.region ? 0 : 1;

        if (options?.preferSameRegion && leftRegionMatch !== rightRegionMatch) {
          return leftRegionMatch - rightRegionMatch;
        }

        const leftValue = left[field] ?? '';
        const rightValue = right[field] ?? '';
        return leftValue.localeCompare(rightValue);
      });

    const uniqueValues = new Set<string>();
    const wrongOptions: string[] = [];

    for (const candidate of preferredCandidates) {
      const value = candidate[field];
      if (!value || value === correctCountry[field] || uniqueValues.has(value)) {
        continue;
      }

      uniqueValues.add(value);
      wrongOptions.push(value);

      if (wrongOptions.length === count) {
        break;
      }
    }

    if (wrongOptions.length < count) {
      const sortedAllCountries = [...this.countries].sort((left, right) => {
        const leftValue = left[field] ?? '';
        const rightValue = right[field] ?? '';
        return leftValue.localeCompare(rightValue);
      });

      for (const candidate of sortedAllCountries) {
        if (candidate.code === correctCountry.code) {
          continue;
        }

        const value = candidate[field];
        if (!value || value === correctCountry[field] || uniqueValues.has(value)) {
          continue;
        }

        uniqueValues.add(value);
        wrongOptions.push(value);

        if (wrongOptions.length === count) {
          break;
        }
      }
    }

    return wrongOptions;
  }

  private getQuizConfig(mode: QuizMode): QuizConfig {
    const configs: Record<QuizMode, QuizConfig> = {
      quick: {
        totalQuestions: QUIZ_MODES.quick.questionCount,
        distribution: QUIZ_MODES.quick.distribution,
      },
      challenge: {
        totalQuestions: QUIZ_MODES.challenge.questionCount,
        distribution: QUIZ_MODES.challenge.distribution,
      },
    };

    return configs[mode];
  }

  private filterVisitedCountries(visitedCodes: string[]): CountryData[] {
    const visitedSet = new Set(visitedCodes);
    return this.countries
      .filter((country) => visitedSet.has(country.code))
      .sort((left, right) => left.code.localeCompare(right.code));
  }

  private orderOptionsDeterministically(options: string[], seed: string): string[] {
    if (options.length <= 1) {
      return options;
    }

    const rotation = this.stableHash(seed) % options.length;
    return [...options.slice(rotation), ...options.slice(0, rotation)];
  }

  private stableHash(value: string): number {
    let hash = 0;
    for (let index = 0; index < value.length; index += 1) {
      hash = (hash * 31 + value.charCodeAt(index)) % 2147483647;
    }
    return hash;
  }
}

export function generateQuiz(
  countries: CountryData[],
  visitedCountries: string[],
  mode: QuizMode,
  options: QuizGenerationOptions = {}
): QuizQuestion[] {
  const generator = new QuizQuestionGenerator(countries);
  return generator.generateQuiz(visitedCountries, mode, options);
}
