import type { CountryData } from '@/lib/data';
import type { QuizMode, QuizQuestion, QuizQuestionType } from '@/app/types/quiz';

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

  generateQuiz(visitedCountries: string[], mode: QuizMode): QuizQuestion[] {
    const config = this.getQuizConfig(mode);
    const visitedData = this.filterVisitedCountries(visitedCountries);

    if (visitedData.length < config.totalQuestions) {
      throw new Error(`Need at least ${config.totalQuestions} visited countries`);
    }

    const questions: QuizQuestion[] = [];
    const shuffledCountries = this.shuffle([...visitedData]);
    const questionTypes = this.generateQuestionTypeSequence(config);

    for (let index = 0; index < config.totalQuestions; index += 1) {
      const country = shuffledCountries[index % shuffledCountries.length];
      const type = questionTypes[index];
      questions.push(this.generateQuestion(country, type, visitedData, index));
    }

    return questions;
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
      options: this.shuffle([country.name, ...wrongOptions]),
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
      options: this.shuffle([country.capital, ...wrongOptions]),
      metadata: {
        difficulty: 'medium',
        region: country.region,
      },
    };
  }

  private generateRegionQuestion(id: string, country: CountryData): QuizQuestion {
    const allRegions = ['Africa', 'Americas', 'Asia', 'Europe', 'Oceania'];
    const wrongRegions = this.shuffle(allRegions.filter((region) => region !== country.region)).slice(0, 3);

    return {
      id,
      type: 'region',
      countryCode: country.code,
      question: `Which continent is ${country.name} located in?`,
      correctAnswer: country.region,
      options: this.shuffle([country.region, ...wrongRegions]),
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
    let candidates = allVisited.filter((country) => country.code !== correctCountry.code);

    if (options?.preferSameRegion) {
      const sameRegion = candidates.filter((country) => country.region === correctCountry.region);
      if (sameRegion.length >= count) {
        candidates = sameRegion;
      }
    }

    const uniqueValues = new Set<string>();
    const wrongOptions: string[] = [];

    for (const candidate of this.shuffle(candidates)) {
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
      for (const candidate of this.shuffle(this.countries)) {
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

  private generateQuestionTypeSequence(config: QuizConfig): QuizQuestionType[] {
    const sequence: QuizQuestionType[] = [
      ...Array(config.distribution.flag).fill('flag'),
      ...Array(config.distribution.capital).fill('capital'),
      ...Array(config.distribution.region).fill('region'),
    ];

    return this.shuffle(sequence);
  }

  private filterVisitedCountries(visitedCodes: string[]): CountryData[] {
    const visitedSet = new Set(visitedCodes);
    return this.countries.filter((country) => visitedSet.has(country.code));
  }

  private shuffle<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
    }
    return shuffled;
  }
}

export function generateQuiz(
  countries: CountryData[],
  visitedCountries: string[],
  mode: QuizMode
): QuizQuestion[] {
  const generator = new QuizQuestionGenerator(countries);
  return generator.generateQuiz(visitedCountries, mode);
}
