import type { QuizResult } from '@/app/types/quiz';
import type {
  CountryRecommendation,
  RecommendationConfidence,
  RecommendationMatchFactors,
} from '@/app/types/recommendation';
import type { CountryData } from '@/lib/data';

type CountryRecommendationEngineParams = {
  visitedCountryCodes: string[];
  quizResults: QuizResult[];
  allCountries: CountryData[];
};

type RegionStats = {
  total: number;
  correct: number;
};

const SCORE_LIMITS = {
  regionPreference: 40,
  quizStrength: 30,
  proximity: 20,
  difficulty: 10,
} as const;

const MAX_DISTANCE_KM = 20000;

const FAMOUS_CAPITALS = new Set([
  'Paris',
  'London',
  'Tokyo',
  'New York',
  'Berlin',
  'Rome',
  'Madrid',
  'Beijing',
  'Moscow',
  'Cairo',
]);

export class CountryRecommendationEngine {
  private readonly visitedCountryCodes: string[];

  private readonly quizResults: QuizResult[];

  private readonly allCountries: CountryData[];

  private readonly countriesByCode: Map<string, CountryData>;

  private readonly regionVisitCount: Map<string, number>;

  private readonly maxRegionVisits: number;

  private readonly regionQuizStats: Map<string, RegionStats>;

  private readonly visitedCountriesData: CountryData[];

  private readonly userLevel: number;

  constructor({ visitedCountryCodes, quizResults, allCountries }: CountryRecommendationEngineParams) {
    this.visitedCountryCodes = visitedCountryCodes;
    this.quizResults = quizResults;
    this.allCountries = allCountries;

    this.countriesByCode = new Map(allCountries.map((country) => [country.code, country]));

    this.visitedCountriesData = visitedCountryCodes
      .map((code) => this.countriesByCode.get(code))
      .filter((country): country is CountryData => Boolean(country));

    this.regionVisitCount = this.buildRegionVisitCount();
    this.maxRegionVisits = Math.max(0, ...Array.from(this.regionVisitCount.values()));
    this.regionQuizStats = this.buildRegionQuizStats();
    this.userLevel = this.calculateUserLevel();
  }

  generateRecommendations(count = 5): CountryRecommendation[] {
    if (count <= 0) {
      return [];
    }

    const visitedSet = new Set(this.visitedCountryCodes);

    return this.allCountries
      .filter((country) => !visitedSet.has(country.code))
      .map((country) => this.scoreCountry(country))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }

  private scoreCountry(country: CountryData): CountryRecommendation {
    const matchFactors: RecommendationMatchFactors = {
      regionPreference: this.calculateRegionPreference(country),
      quizStrength: this.calculateQuizStrength(country),
      proximity: this.calculateProximity(country),
      difficulty: this.calculateDifficulty(country),
    };

    const score = this.roundToSingleDecimal(
      matchFactors.regionPreference +
        matchFactors.quizStrength +
        matchFactors.proximity +
        matchFactors.difficulty
    );

    return {
      country,
      score,
      reasons: this.generateReasons(country, matchFactors),
      confidence: this.calculateConfidence(score),
      matchFactors,
    };
  }

  private buildRegionVisitCount(): Map<string, number> {
    const counts = new Map<string, number>();

    for (const country of this.visitedCountriesData) {
      counts.set(country.region, (counts.get(country.region) ?? 0) + 1);
    }

    return counts;
  }

  private buildRegionQuizStats(): Map<string, RegionStats> {
    const stats = new Map<string, RegionStats>();

    for (const result of this.quizResults) {
      const country = this.countriesByCode.get(result.countryCode);
      if (!country) {
        continue;
      }

      const existing = stats.get(country.region) ?? { total: 0, correct: 0 };
      existing.total += 1;
      if (result.correct) {
        existing.correct += 1;
      }
      stats.set(country.region, existing);
    }

    return stats;
  }

  private calculateRegionPreference(country: CountryData): number {
    if (this.maxRegionVisits === 0) {
      return SCORE_LIMITS.regionPreference / 2;
    }

    const regionVisits = this.regionVisitCount.get(country.region) ?? 0;
    return this.roundToSingleDecimal((regionVisits / this.maxRegionVisits) * SCORE_LIMITS.regionPreference);
  }

  private calculateQuizStrength(country: CountryData): number {
    const regionStats = this.regionQuizStats.get(country.region);
    if (!regionStats || regionStats.total === 0) {
      return SCORE_LIMITS.quizStrength / 2;
    }

    const accuracy = regionStats.correct / regionStats.total;
    return this.roundToSingleDecimal(accuracy * SCORE_LIMITS.quizStrength);
  }

  private calculateProximity(country: CountryData): number {
    if (this.visitedCountriesData.length === 0 || !this.hasCoordinates(country.latlng)) {
      return SCORE_LIMITS.proximity / 2;
    }

    let nearestDistance = Infinity;

    for (const visitedCountry of this.visitedCountriesData) {
      if (!this.hasCoordinates(visitedCountry.latlng)) {
        continue;
      }

      const distance = this.calculateDistance(country.latlng, visitedCountry.latlng);
      nearestDistance = Math.min(nearestDistance, distance);
    }

    if (!Number.isFinite(nearestDistance)) {
      return SCORE_LIMITS.proximity / 2;
    }

    const normalizedDistance = Math.min(nearestDistance / MAX_DISTANCE_KM, 1);
    return this.roundToSingleDecimal((1 - normalizedDistance) * SCORE_LIMITS.proximity);
  }

  private calculateDifficulty(country: CountryData): number {
    const familiarity = this.calculateCountryFamiliarity(country);
    const difficultyMatch = 1 - Math.abs(this.userLevel - familiarity);
    return this.roundToSingleDecimal(Math.max(0, difficultyMatch) * SCORE_LIMITS.difficulty);
  }

  private calculateUserLevel(): number {
    if (this.quizResults.length === 0) {
      return 0;
    }

    const correctAnswers = this.quizResults.filter((result) => result.correct).length;
    return correctAnswers / this.quizResults.length;
  }

  private calculateCountryFamiliarity(country: CountryData): number {
    let familiarity = 0.5;

    if (country.population > 50000000) {
      familiarity += 0.2;
    } else if (country.population > 10000000) {
      familiarity += 0.1;
    }

    if (country.area > 1000000) {
      familiarity += 0.15;
    } else if (country.area > 100000) {
      familiarity += 0.05;
    }

    if (FAMOUS_CAPITALS.has(country.capital)) {
      familiarity += 0.2;
    }

    return Math.min(familiarity, 1);
  }

  private calculateDistance(from: [number, number], to: [number, number]): number {
    const earthRadiusKm = 6371;
    const latDelta = this.toRadians(to[0] - from[0]);
    const lonDelta = this.toRadians(to[1] - from[1]);

    const a =
      Math.sin(latDelta / 2) * Math.sin(latDelta / 2) +
      Math.cos(this.toRadians(from[0])) *
        Math.cos(this.toRadians(to[0])) *
        Math.sin(lonDelta / 2) *
        Math.sin(lonDelta / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return earthRadiusKm * c;
  }

  private toRadians(degrees: number): number {
    return degrees * (Math.PI / 180);
  }

  private hasCoordinates(latlng: [number, number]): boolean {
    return Number.isFinite(latlng[0]) && Number.isFinite(latlng[1]) && !(latlng[0] === 0 && latlng[1] === 0);
  }

  private generateReasons(country: CountryData, factors: RecommendationMatchFactors): string[] {
    const reasons: string[] = [];

    if (factors.regionPreference >= 30) {
      reasons.push(`You explore ${country.region} often`);
    } else if (factors.regionPreference <= 10) {
      reasons.push(`Fresh region option: ${country.region}`);
    }

    if (factors.quizStrength >= 25) {
      reasons.push(`Strong quiz performance in ${country.region}`);
    } else if (factors.quizStrength <= 10) {
      reasons.push(`Good challenge area for quiz growth`);
    }

    if (factors.proximity >= 15) {
      reasons.push('Close to countries you already visited');
    }

    if (factors.difficulty >= 7) {
      reasons.push('Difficulty matches your current level');
    }

    return reasons.length > 0 ? reasons : ['Great next destination to discover'];
  }

  private calculateConfidence(score: number): RecommendationConfidence {
    if (score >= 70) {
      return 'high';
    }

    if (score >= 50) {
      return 'medium';
    }

    return 'low';
  }

  private roundToSingleDecimal(value: number): number {
    return Math.round(value * 10) / 10;
  }
}